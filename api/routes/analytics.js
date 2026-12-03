// Analytics de navegação. Público: POST /api/nav (o site manda pageview e tempo). Admin: GET /api/admin/analytics e /api/admin/analytics/memes.
import { createHmac } from 'node:crypto';
import { send, lerJson, limited } from '../lib/http.js';
import { paginaDe, origemDe, dispositivoDe, ehRobo } from '../lib/navegacao.js';

const HOJE = "(now() AT TIME ZONE 'America/Sao_Paulo')::date";
const FILTRO = { hoje: `dia = ${HOJE}`, '7d': `dia >= ${HOJE} - 6`, '30d': `dia >= ${HOJE} - 29`, total: 'TRUE' };
const periodoDe = (q) => (Object.hasOwn(FILTRO, q) ? q : 'hoje');

// Cache de resposta do painel, em memória da API: o dado é agregado por dia e o painel pode atrasar alguns segundos.
// ANALYTICS_CACHE_MS (padrão 30000; 0 desliga). Uma entrada por banco (pool) e chave; pedidos iguais ao mesmo tempo dividem a mesma consulta.
const caches = new WeakMap();
const ttlCache = () => { const n = Number(process.env.ANALYTICS_CACHE_MS); return Number.isFinite(n) && n >= 0 ? n : 30000; };
async function comCache(pool, chave, calcular) {
  const ttl = ttlCache();
  if (!ttl) return calcular();
  let m = caches.get(pool); if (!m) caches.set(pool, m = new Map());
  const agora = Date.now(), e = m.get(chave);
  if (e && (e.pronto ? e.ate > agora : true)) return e.p;
  const p = calcular();
  const nova = { p, ate: agora + ttl, pronto: false };
  m.set(chave, nova);
  p.then(() => { nova.pronto = true; nova.ate = Date.now() + ttl; }, () => { if (m.get(chave) === nova) m.delete(chave); });
  return p;
}

export default function registrar(r) {
  r.post('/api/nav', async ({ req, res, pool, ip, chaveHmac }) => {
    if (limited('nav:' + ip, 400)) return send(res, 429, { erro: 'calma' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    if (b.t !== 'pv' && b.t !== 'tempo') return send(res, 400, { erro: 'evento inválido' });
    const ua = String(req.headers['user-agent'] || '');
    if (ehRobo(ua)) return send(res, 202, { ok: true }); // robôs não entram na conta
    const pagina = paginaDe(b.p), origem = origemDe(b.r, String(req.headers.host || '').split(':')[0].toLowerCase()), disp = dispositivoDe(ua);
    if (b.t === 'pv') {
      await pool.query(
        `INSERT INTO analytics_dia (dia, pagina, origem, dispositivo, visualizacoes, sessoes) VALUES (${HOJE}, $1, $2, $3, 1, $4)
         ON CONFLICT (dia, pagina, origem, dispositivo) DO UPDATE SET visualizacoes = analytics_dia.visualizacoes + 1, sessoes = analytics_dia.sessoes + $4`,
        [pagina, origem, disp, b.n === true ? 1 : 0]);
      const vis = createHmac('sha256', chaveHmac || 'naosalvo').update('nav|' + ip + '|' + ua).digest('hex').slice(0, 32);
      const novo = await pool.query(`INSERT INTO analytics_visitante_dia (dia, visitante) VALUES (${HOJE}, $1) ON CONFLICT DO NOTHING`, [vis]);
      if (novo.rowCount) {
        await pool.query(`INSERT INTO analytics_visitantes (dia, visitantes) VALUES (${HOJE}, 1) ON CONFLICT (dia) DO UPDATE SET visitantes = analytics_visitantes.visitantes + 1`);
      }
      if (Math.random() < 0.02) await pool.query(`DELETE FROM analytics_visitante_dia WHERE dia < ${HOJE} - 2`).catch(() => {});
    } else {
      const s = Math.floor(Number(b.s));
      if (!Number.isFinite(s) || s < 1 || s > 300) return send(res, 400, { erro: 'tempo inválido' });
      await pool.query(
        `INSERT INTO analytics_dia (dia, pagina, origem, dispositivo, segundos) VALUES (${HOJE}, $1, $2, $3, $4)
         ON CONFLICT (dia, pagina, origem, dispositivo) DO UPDATE SET segundos = analytics_dia.segundos + $4`, [pagina, origem, disp, s]);
    }
    return send(res, 202, { ok: true });
  });

  // resumo por período + série dos últimos 30 dias + quebras (páginas, origens, dispositivos) do período pedido
  // 2 consultas para os 4 períodos (antes eram 8, uma depois da outra) + série e quebras em paralelo; resposta guardada por poucos segundos
  r.get('/api/admin/analytics', async ({ res, pool, url }) => {
    const per = periodoDe(url.searchParams.get('periodo'));
    const dado = await comCache(pool, 'resumo:' + per, async () => {
      const quebra = async (col) => (await pool.query(
        `SELECT ${col} AS nome, sum(visualizacoes)::int AS visualizacoes, sum(sessoes)::int AS sessoes, sum(segundos)::bigint AS segundos
           FROM analytics_dia WHERE ${FILTRO[per]} GROUP BY ${col} ORDER BY sum(visualizacoes) DESC, ${col} LIMIT 15`)).rows
        .map((x) => ({ ...x, segundos: Number(x.segundos) }));
      const chaves = Object.keys(FILTRO);
      // chaves e filtros são constantes do código (nada vem da requisição)
      const colsDia = chaves.map((k) => `coalesce(sum(visualizacoes) FILTER (WHERE ${FILTRO[k]}),0)::int AS "${k}_v", coalesce(sum(sessoes) FILTER (WHERE ${FILTRO[k]}),0)::int AS "${k}_s", coalesce(sum(segundos) FILTER (WHERE ${FILTRO[k]}),0)::bigint AS "${k}_t"`).join(', ');
      const colsVis = chaves.map((k) => `coalesce(sum(visitantes) FILTER (WHERE ${FILTRO[k]}),0)::int AS "${k}"`).join(', ');
      const [dia, vis, serie, paginas, origens, dispositivos] = await Promise.all([
        pool.query(`SELECT ${colsDia} FROM analytics_dia`),
        pool.query(`SELECT ${colsVis} FROM analytics_visitantes`),
        pool.query(
          `SELECT d::date::text AS dia, coalesce(a.visualizacoes,0)::int AS visualizacoes, coalesce(a.sessoes,0)::int AS sessoes, coalesce(v.visitantes,0)::int AS visitantes, coalesce(a.segundos,0)::int AS segundos
             FROM generate_series(${HOJE} - 29, ${HOJE}, interval '1 day') d
             LEFT JOIN (SELECT dia, sum(visualizacoes) AS visualizacoes, sum(sessoes) AS sessoes, sum(segundos) AS segundos FROM analytics_dia WHERE dia >= ${HOJE} - 29 GROUP BY dia) a ON a.dia = d::date
             LEFT JOIN analytics_visitantes v ON v.dia = d::date ORDER BY d`),
        quebra('pagina'), quebra('origem'), quebra('dispositivo')]);
      const periodos = {};
      for (const k of chaves) {
        const seg = Number(dia.rows[0][k + '_t']), ses = dia.rows[0][k + '_s'];
        periodos[k] = { visualizacoes: dia.rows[0][k + '_v'], sessoes: ses, visitantes: vis.rows[0][k], segundos: seg, tempo_medio_sessao: ses ? Math.round(seg / ses) : 0 };
      }
      return { periodo: per, periodos, serie: serie.rows, paginas, origens, dispositivos };
    });
    return send(res, 200, dado, { 'Cache-Control': 'no-store' });
  });

  // memes mais vistos: ?periodo=hoje|7d|30d|total & tipo=visita|clique
  r.get('/api/admin/analytics/memes', async ({ res, pool, url }) => {
    const per = periodoDe(url.searchParams.get('periodo')), tipo = url.searchParams.get('tipo') === 'clique' ? 'clique' : 'visita';
    const rows = await comCache(pool, 'memes:' + per + ':' + tipo, async () => (await pool.query(
      `SELECT m.id, m.titulo, m.status, sum(e.total)::int AS total
         FROM eventos_meme_dia e JOIN memes m ON m.id = e.meme_id
        WHERE e.tipo = $1 AND ${FILTRO[per].replace(/\bdia\b/g, 'e.dia')} GROUP BY m.id, m.titulo, m.status
        ORDER BY total DESC, m.titulo LIMIT 10`, [tipo])).rows);
    return send(res, 200, { periodo: per, tipo, itens: rows }, { 'Cache-Control': 'no-store' });
  });
}
