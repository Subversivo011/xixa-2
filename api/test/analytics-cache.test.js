// Painel: o resumo do analytics fica guardado por poucos segundos (ANALYTICS_CACHE_MS) e os índices do log existem.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { bancoDeTeste, servidor, semBanco } from './helpers.js';

const skip = semBanco();
const T = { headers: { Authorization: 'Bearer segredo' } };
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36';
let db, api;
before(async () => { if (skip) return; process.env.ANALYTICS_CACHE_MS = '60000'; db = await bancoDeTeste(); api = await servidor(db.pool, { adminToken: 'segredo' }); });
after(async () => { delete process.env.ANALYTICS_CACHE_MS; if (skip) return; await api.fechar(); await db.fechar(); });

test('analytics: segundo pedido vem do cache; sem cache (0) enxerga o dado novo', { skip }, async () => {
  const pv = () => api.post('/api/nav', { t: 'pv', p: '/', r: '', n: true }, { headers: { 'user-agent': UA, 'x-forwarded-for': '10.0.0.' + Math.floor(Math.random() * 200) } });
  await pv();
  const a = (await api.get('/api/admin/analytics?periodo=hoje', T)).json;
  await pv(); await pv();
  const b = (await api.get('/api/admin/analytics?periodo=hoje', T)).json;
  assert.equal(b.periodos.hoje.visualizacoes, a.periodos.hoje.visualizacoes, 'veio do cache');
  process.env.ANALYTICS_CACHE_MS = '0';
  const c = (await api.get('/api/admin/analytics?periodo=hoje', T)).json;
  assert.equal(c.periodos.hoje.visualizacoes, a.periodos.hoje.visualizacoes + 2, 'sem cache vê os novos');
  assert.deepEqual(Object.keys(c.periodos).sort(), ['30d', '7d', 'hoje', 'total']);
  process.env.ANALYTICS_CACHE_MS = '60000';
});

test('índices do log de auditoria existem (filtro por ação e por usuário)', { skip }, async () => {
  const { rows } = await db.pool.query("SELECT indexname FROM pg_indexes WHERE schemaname = current_schema() AND tablename = 'log_auditoria'");
  const nomes = rows.map((r) => r.indexname);
  assert.ok(nomes.includes('log_auditoria_acao_id_idx') && nomes.includes('log_auditoria_usuario_id_idx'), nomes.join(','));
});
