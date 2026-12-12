// Medalhas: mede o que a pessoa já fez (tudo no razão/tabelas do servidor), grava as que ela passou a cumprir
// e devolve as que ainda não viu (para o site tocar a animação). Retroativo: a primeira verificação já dá as antigas.
import { MEDALHAS, POR_ID } from './catalogo.js';
import { ErroNegocio, sequenciaDeLogin, carregarRegras } from '../economia/servico.js';

export const MAX_DESTAQUE = 3;
const FUSO_PADRAO = 'America/Sao_Paulo';

/** O que a pessoa já fez, contado no banco. Uma ida só (consultas em paralelo), sem tocar em nada. */
export async function metricas(pool, usuario) {
  const id = usuario.id;
  const regras = await carregarRegras(pool).catch(() => null);
  const fuso = (regras && regras.limites && regras.limites.fuso) || FUSO_PADRAO;
  const um = async (sql, v = [id]) => (await pool.query(sql, v)).rows[0] || {};
  const [inv, pac, col, moe, tro, env, lnk, mp, rec, pub, com, xp, seq] = await Promise.all([
    um(`SELECT count(*)::int AS distintas, count(DISTINCT c.raridade)::int AS raridades,
               bool_or(c.raridade = 'Lendário') AS lendaria, bool_or(c.raridade = 'Mítico') AS mitica
          FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id WHERE i.usuario_id = $1 AND i.quantidade > 0`),
    um('SELECT count(*)::int AS n FROM pacotes_abertos WHERE usuario_id = $1'),
    // coleção completa conta para sempre (o razão paga uma vez por coleção), mesmo que a pessoa troque cartas depois
    um(`SELECT greatest(
          (SELECT count(*) FROM eventos_xp WHERE usuario_id = $1 AND motivo = 'colecao_completa'),
          (SELECT count(*) FROM (SELECT c.colecao_id FROM cartas c
             LEFT JOIN inventario_cartas i ON i.carta_id = c.id AND i.usuario_id = $1 AND i.quantidade > 0
             GROUP BY c.colecao_id HAVING count(*) = count(i.carta_id)) k))::int AS n`),
    um('SELECT coalesce(sum(valor), 0)::bigint AS n FROM movimentos_moeda WHERE usuario_id = $1'),
    um("SELECT count(*)::int AS n FROM trocas WHERE status = 'aceita' AND (proponente_id = $1 OR aceito_por = $1)"),
    um("SELECT count(*)::int AS n FROM envios WHERE usuario_id = $1 AND status = 'aprovado'"),
    um("SELECT count(*)::int AS n FROM links_sugeridos WHERE usuario_id = $1 AND status = 'aprovado'"),
    // memepedia_edicoes não tem usuario_id: casa pelo apelido (mesmo limite conhecido da exclusão de conta)
    um("SELECT count(*)::int AS n FROM memepedia_edicoes WHERE status = 'aprovado' AND lower(autor) = lower($1)", [usuario.apelido || '']),
    um('SELECT count(*)::int AS n FROM recados WHERE autor_id = $1'),
    um('SELECT count(*)::int AS n FROM publicacoes WHERE usuario_id = $1'),
    um('SELECT count(*)::int AS n FROM comentarios WHERE usuario_id = $1 AND NOT oculto'),
    um(`SELECT count(*) FILTER (WHERE motivo = 'visita_diaria')::int AS dias,
               count(*) FILTER (WHERE motivo = 'jujuba')::int AS jujubas,
               bool_or(motivo = 'visita_diaria' AND extract(hour FROM criado_em AT TIME ZONE $2) < 5) AS madrugada
          FROM eventos_xp WHERE usuario_id = $1 AND motivo IN ('visita_diaria', 'jujuba')`, [id, fuso]),
    sequenciaDeLogin(pool, id).catch(() => 0)
  ]);
  return {
    pacotes: pac.n || 0, distintas: inv.distintas || 0, raridades: inv.raridades || 0,
    lendaria: !!inv.lendaria, mitica: !!inv.mitica, colecoes: col.n || 0, moedas: Number(moe.n || 0),
    trocas: tro.n || 0, envios: env.n || 0, links: lnk.n || 0, memepedia: mp.n || 0, recados: rec.n || 0,
    publicacoes: pub.n || 0, comentarios: com.n || 0,
    dias: xp.dias || 0, jujubas: xp.jujubas || 0, madrugada: !!xp.madrugada, sequencia: Number(seq) || 0
  };
}

/** Grava as medalhas que a pessoa passou a cumprir. Devolve os ids gravados agora. Idempotente (PK + DO NOTHING). */
export async function verificar(pool, usuario) {
  const m = await metricas(pool, usuario);
  const cumpre = MEDALHAS.filter((x) => { try { return !!x.regra(m); } catch { return false; } }).map((x) => x.id);
  if (!cumpre.length) return [];
  const { rows } = await pool.query(
    `INSERT INTO medalhas_usuario (usuario_id, medalha_id) SELECT $1, unnest($2::text[])
     ON CONFLICT DO NOTHING RETURNING medalha_id`, [usuario.id, cumpre]);
  return rows.map((r) => r.medalha_id);
}

/** Forma pública de uma medalha. Secreta ainda não ganha: só o nível e o grupo (nome, texto e emoji escondidos). */
export function publica(x, ganha) {
  const base = { id: x.id, nivel: x.nivel, grupo: x.grupo, secreta: !!x.secreta, ganha_em: ganha ? ganha.ganha_em : null };
  if (x.secreta && !ganha) return { ...base, nome: '???', desc: 'Medalha secreta. Continue explorando o museu.', emoji: null, meme: null };
  return { ...base, nome: x.nome, desc: x.desc, emoji: x.emoji, meme: x.meme || null };
}

/** Quantas pessoas (com pelo menos uma medalha) têm cada medalha: a raridade real de cada uma. */
async function raridade(pool) {
  const { rows } = await pool.query(
    `SELECT medalha_id, count(*)::int AS n, (SELECT count(DISTINCT usuario_id) FROM medalhas_usuario)::int AS total
       FROM medalhas_usuario GROUP BY medalha_id`);
  const total = rows.length ? rows[0].total : 0, por = {};
  for (const r of rows) por[r.medalha_id] = r.n;
  return { total, por };
}

/** Catálogo completo com o que a pessoa ganhou, a vitrine e a porcentagem de quem tem cada uma. */
export async function listarDe(pool, usuarioId) {
  const [{ rows: ganhas }, { rows: [u] }, rar] = await Promise.all([
    pool.query('SELECT medalha_id, ganha_em, vista_em FROM medalhas_usuario WHERE usuario_id = $1', [usuarioId]),
    pool.query('SELECT medalhas_destaque FROM usuarios WHERE id = $1', [usuarioId]),
    raridade(pool)
  ]);
  const mapa = new Map(ganhas.filter((g) => POR_ID.has(g.medalha_id)).map((g) => [g.medalha_id, g]));
  const itens = MEDALHAS.map((x) => ({
    ...publica(x, mapa.get(x.id)),
    pct: rar.total ? Math.round(((rar.por[x.id] || 0) / rar.total) * 1000) / 10 : 0
  }));
  // vitrine: as escolhidas (que a pessoa ainda tem no catálogo); sem escolha = as 3 mais recentes
  let destaque = ((u && u.medalhas_destaque) || []).filter((id) => mapa.has(id)).slice(0, MAX_DESTAQUE);
  const escolheu = destaque.length > 0;
  if (!escolheu) destaque = [...mapa.values()].sort((a, b) => new Date(b.ganha_em) - new Date(a.ganha_em) || a.medalha_id.localeCompare(b.medalha_id)).slice(0, MAX_DESTAQUE).map((g) => g.medalha_id);
  return {
    itens, total: MEDALHAS.length, ganhas: mapa.size, destaque, destaque_escolhido: escolheu,
    nao_vistas: ganhas.filter((g) => !g.vista_em && POR_ID.has(g.medalha_id)).map((g) => g.medalha_id)
  };
}

/** Do dono: verifica (grava as novas) e devolve tudo, com as que ainda não viu na ordem em que ganhou. */
export async function minhas(pool, usuario) {
  await verificar(pool, usuario);
  const r = await listarDe(pool, usuario.id);
  const ordem = new Map(r.itens.map((x) => [x.id, x.ganha_em]));
  r.nao_vistas.sort((a, b) => new Date(ordem.get(a)) - new Date(ordem.get(b)) || MEDALHAS.findIndex((x) => x.id === a) - MEDALHAS.findIndex((x) => x.id === b));
  return r;
}

/** Marca como vistas (a animação já tocou). Só as da própria pessoa; ids desconhecidos são ignorados. */
export async function marcarVistas(pool, usuario, ids) {
  if (!Array.isArray(ids) || ids.length > MEDALHAS.length) throw new ErroNegocio(422, 'ids inválidos');
  const ok = ids.filter((i) => typeof i === 'string' && POR_ID.has(i));
  if (!ok.length) return { vistas: 0 };
  const { rowCount } = await pool.query(
    'UPDATE medalhas_usuario SET vista_em = now() WHERE usuario_id = $1 AND medalha_id = ANY($2) AND vista_em IS NULL', [usuario.id, ok]);
  return { vistas: rowCount };
}

/** Vitrine do perfil: até 3 medalhas que a pessoa TEM, sem repetir. Lista vazia = volta para as mais recentes. */
export async function definirDestaque(pool, usuario, ids) {
  if (!Array.isArray(ids) || ids.length > MAX_DESTAQUE || ids.some((i) => typeof i !== 'string' || !POR_ID.has(i)) || new Set(ids).size !== ids.length) {
    throw new ErroNegocio(422, `escolha até ${MAX_DESTAQUE} medalhas diferentes`);
  }
  if (ids.length) {
    const { rows } = await pool.query('SELECT medalha_id FROM medalhas_usuario WHERE usuario_id = $1 AND medalha_id = ANY($2)', [usuario.id, ids]);
    if (rows.length !== ids.length) throw new ErroNegocio(422, 'você só pode destacar medalhas que já ganhou');
  }
  await pool.query('UPDATE usuarios SET medalhas_destaque = $2 WHERE id = $1', [usuario.id, ids]);
  return { destaque: ids };
}
