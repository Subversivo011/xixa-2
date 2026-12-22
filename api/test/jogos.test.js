// Jogos da página inicial: Juízo Final (voto, fechamento e XP), Copa dos Memes (fases, XP, campeão) e o placar do "Que ano foi isso?".
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { verJuizo, votarJuizo, verCopa, votarCopa, virarDia, somaDias } from '../jogos/servico.js';

const skip = semBanco(); let db, s; const U = {};
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, H = (u) => ({ headers: { 'X-Test-User': u } });
const xp = async (u, motivo) => (await q('SELECT coalesce(sum(valor),0)::int AS n FROM eventos_xp WHERE usuario_id = $1 AND motivo = $2', [U[u], motivo]))[0].n;
const D0 = new Date('2027-03-01T15:00:00Z'), mais = (n) => new Date(D0.getTime() + n * 864e5);
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  for (const u of ['ana', 'bia', 'caio']) { await s.get('/api/carteira', H(u)); U[u] = Number((await q('SELECT id FROM usuarios WHERE apelido = $1', [u]))[0].id); } });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const eu = (u, agora) => ({ quem: 'u:' + U[u], usuarioId: U[u], agora });

test('Juízo: 10 memes sem selo por dia, voto único, parcial escondida, visitante conta e o XP sai quando o dia fecha', { skip }, async () => {
  const j = await verJuizo(db.pool, eu('ana', D0)); assert.equal(j.dia, '2027-03-01'); assert.equal(j.memes.length, 10); assert.equal(new Date(j.fecha_em).toISOString(), '2027-03-02T03:00:00.000Z');
  assert.equal((await q('SELECT count(*)::int AS n FROM juizo_memes j JOIN memes m ON m.id = j.meme_id WHERE m.cuidado_tipo IS NOT NULL'))[0].n, 0);
  const [a, b, c] = j.memes.map((m) => m.id), votar = (u, memeId, salvo) => votarJuizo(db.pool, { ...eu(u, D0), memeId, salvo });
  await votar('ana', a, true); await votar('bia', a, true); await votar('caio', a, false);          // a: salvo 2 x 1
  assert.equal((await votar('ana', a, false)).voto, true, 'o primeiro voto é o que vale');
  await votar('ana', b, true); await votar('bia', b, false);                                          // b: empate, vale para os dois
  await votar('caio', c, false); await votarJuizo(db.pool, { quem: 'v:x', memeId: c, salvo: true, agora: D0 }); await votarJuizo(db.pool, { quem: 'v:y', memeId: c, salvo: true, agora: D0 }); // visitantes viram o c
  const meio = await verJuizo(db.pool, eu('ana', D0)); assert.equal(meio.memes[0].voto, true); assert.ok(!JSON.stringify(meio).includes('pct_salvo'), 'sem parcial antes de fechar');
  await assert.rejects(votarJuizo(db.pool, { ...eu('ana', D0), memeId: 'nao-esta', salvo: true }), /julgamento/);
  assert.equal(await xp('ana', 'juizo'), 0);
  const d1 = await verJuizo(db.pool, eu('ana', mais(1))); await virarDia(db.pool, mais(1));
  assert.deepEqual([await xp('ana', 'juizo'), await xp('bia', 'juizo'), await xp('caio', 'juizo')], [10, 10, 0]);
  assert.deepEqual(d1.ultimo, { dia: '2027-03-01', ontem: true, votos: 2, acertos: 2, xp: 10 });
  assert.deepEqual(d1.julgados.find((x) => x.id === a), { id: a, titulo: d1.julgados.find((x) => x.id === a).titulo, pct_salvo: 67, voto: true });
  assert.ok(d1.memes.every((m) => !j.memes.some((x) => x.id === m.id)), 'não repete no dia seguinte'); assert.equal((await q("SELECT count(*)::int AS n FROM juizo_votos WHERE usuario_id IS NULL"))[0].n, 0, 'apaga o rastro do visitante');
});

test('Copa: quartas, semifinal e final fecham sozinhas; quem acertou ganha 10 e 25 XP; começa outra depois', { skip }, async () => {
  const ini = await verCopa(db.pool, { usuarioId: U.ana, agora: mais(1) }), dia = (await q("SELECT to_char(inicio, 'YYYY-MM-DD') AS d FROM copas ORDER BY id LIMIT 1"))[0].d; assert.equal(dia, '2027-03-01');
  assert.deepEqual([ini.fase, ini.fase_nome, ini.jogos.length], [1, 'quartas', 4]); assert.equal(new Set(ini.jogos.flatMap((g) => [g.a.id, g.b.id])).size, 8); assert.ok(!('pct_a' in ini.jogos[0]));
  const votar = (u, g, memeId, n) => votarCopa(db.pool, { usuarioId: U[u], fase: g.fase, ordem: g.ordem, memeId, agora: mais(n) });
  const g1 = ini.jogos[0]; await votar('ana', g1, g1.b.id, 1); await votar('bia', g1, g1.b.id, 1); await votar('caio', g1, g1.a.id, 1);
  assert.equal((await votar('ana', g1, g1.a.id, 1)).meu, g1.b.id); await assert.rejects(votar('ana', g1, 'outro', 1), /fechou/);
  const semi = await verCopa(db.pool, { usuarioId: U.ana, agora: mais(2) }); assert.equal(semi.fase, 2); assert.equal(semi.jogos.length, 6);
  assert.deepEqual([semi.jogos[0].vencedor, semi.jogos[0].pct_a, semi.jogos[0].acertou], [g1.b.id, 33, true]); assert.equal(semi.jogos[4].a.id, g1.b.id);
  assert.deepEqual([await xp('ana', 'copa'), await xp('bia', 'copa'), await xp('caio', 'copa')], [10, 10, 0]);
  await q("UPDATE memes SET status = 'oculto' WHERE id = $1", [semi.jogos[4].b.id]); await votar('caio', semi.jogos[4], semi.jogos[4].b.id, 2); // saiu do site: perde mesmo com voto
  const fin = await verCopa(db.pool, { usuarioId: U.ana, agora: mais(4) }), gf = fin.jogos.find((g) => g.fase === 3); assert.equal(fin.fase, 3); assert.equal(gf.a.id, g1.b.id);
  await votar('ana', gf, gf.a.id, 5);
  const nova = await verCopa(db.pool, { usuarioId: U.ana, agora: mais(7) }); assert.equal(nova.fase, 1); assert.notEqual(nova.copa, fin.copa); assert.equal(nova.campeao.id, g1.b.id);
  assert.equal(await xp('ana', 'copa'), 35); assert.ok(!nova.jogos.some((g) => [g.a.id, g.b.id].includes(g1.b.id)), 'quem jogou descansa');
  // site parado por semanas: fecha tudo de uma vez, sem repetir prêmio
  const tarde = await verCopa(db.pool, { usuarioId: null, agora: mais(40) }); assert.equal(tarde.fase, 1); assert.equal(await xp('ana', 'copa'), 35); assert.equal((await q('SELECT count(*)::int AS n FROM copas WHERE fechada_em IS NULL'))[0].n, 1);
  assert.equal(somaDias('2027-02-28', 1), '2027-03-01');
});

test('rotas: visitante vota só no Juízo; Copa e placar pedem login; recorde é só da própria pessoa', { skip }, async () => {
  const j = (await s.get('/api/jogos/juizo')).json; assert.equal(j.memes.length, 10);
  assert.equal((await s.post('/api/jogos/juizo/voto', { meme_id: j.memes[0].id, salvo: true })).status, 200); assert.equal((await s.get('/api/jogos/juizo')).json.memes[0].voto, true);
  assert.equal((await s.post('/api/jogos/juizo/voto', { meme_id: j.memes[0].id, salvo: 'sim' })).status, 422);
  const c = (await s.get('/api/jogos/copa')).json; assert.ok(c.jogos.length >= 4); const g = c.jogos.at(-1), v = { fase: g.fase, ordem: g.ordem, meme_id: g.a.id };
  assert.equal((await s.post('/api/jogos/copa/voto', v)).status, 401); assert.equal((await s.post('/api/jogos/copa/voto', v, H('ana'))).json.meu, g.a.id);
  assert.equal((await s.get('/api/jogos/ano')).status, 401);
  const p1 = (await s.post('/api/jogos/ano', { pontos: 300, acertos: 3 }, H('ana'))).json; assert.deepEqual([p1.recorde, p1.novo_recorde, p1.recorde_anterior], [300, true, 0]);
  const p2 = (await s.post('/api/jogos/ano', { pontos: 120, acertos: 1 }, H('ana'))).json; assert.deepEqual([p2.recorde, p2.novo_recorde, p2.dias.length, p2.dias[0].pontos, p2.dias[0].partidas], [300, false, 1, 300, 2]);
  assert.equal((await s.get('/api/jogos/ano', H('bia'))).json.recorde, 0); assert.equal((await s.post('/api/jogos/ano', { pontos: -5, acertos: 0 }, H('ana'))).status, 422);
});
