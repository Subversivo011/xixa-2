// XP e moedas de quem põe meme ou link direto no site (equipe) e o mesmo XP de moderação para admin, moderador e patente.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { premiarMemeDireto } from '../economia/equipe.js';

const skip = semBanco();
let db, s, dona, outra;
const como = (a) => ({ headers: { 'X-Test-User': a } });
const POST = (c, b, u) => s.post(c, b, como(u)), PATCH = (id, b, u) => s.patch('/api/admin/memes/' + id, b, como(u));
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
async function pessoa(a, papel = 'usuario') {
  await s.get('/api/carteira', como(a)); const [{ id }] = await q('SELECT id FROM usuarios WHERE lower(apelido) = lower($1)', [a]);
  await q("UPDATE usuarios SET criado_em = now() - interval '10 days', cadastro_completo_em = now(), papel = $2 WHERE id = $1", [id, papel]); return Number(id);
}
// [XP, moedas] do razão, conferindo que o cache da conta bate
async function saldo(id) {
  const [r] = await q(`SELECT u.xp::int, u.moedas::int, (SELECT coalesce(sum(valor),0) FROM eventos_xp WHERE usuario_id = u.id)::int AS rx,
    (SELECT coalesce(sum(valor),0) FROM movimentos_moeda WHERE usuario_id = u.id)::int AS rm FROM usuarios u WHERE id = $1`, [id]);
  assert.deepEqual([r.xp, r.moedas], [r.rx, r.rm]); return [r.xp, r.moedas];
}
const ganho = async (id, fn) => { const a = await saldo(id); await fn(); const b = await saldo(id); return [b[0] - a[0], b[1] - a[1]]; };
const novo = (id, u, o = {}) => async () => assert.equal((await POST('/api/admin/memes', { id, titulo: 'Meme ' + id, ano: 2010, categoria: 'TV', ...o }, u)).status, 201);
const muda = (id, b, u) => async () => assert.equal((await PATCH(id, b, u)).status, 200);
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  dona = await pessoa('dona', 'admin'); outra = await pessoa('outra', 'admin');
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('meme adicionado direto: 25 XP e nenhuma moeda, uma vez só', { skip }, async () => {
  assert.deepEqual(await ganho(dona, novo('xe-1', 'dona')), [25, 0]);
  assert.deepEqual(await ganho(dona, async () => { await muda('xe-1', { status: 'oculto' }, 'dona')(); await muda('xe-1', { status: 'publicado' }, 'dona')(); await Promise.all([premiarMemeDireto(db.pool, 'xe-1'), premiarMemeDireto(db.pool, 'xe-1')]); }), [0, 0]);
});

test('rascunho só paga quando vai para o ar, para quem criou', { skip }, async () => {
  assert.deepEqual(await ganho(dona, novo('xe-2', 'dona', { status: 'oculto' })), [0, 0]);
  const o = await saldo(outra);
  assert.deepEqual(await ganho(dona, muda('xe-2', { status: 'publicado' }, 'outra')), [25, 0]);
  assert.deepEqual(await saldo(outra), o, 'quem só publicou não ganha');
});

test('link direto em meme que já existia: 10 XP e 5 moedas por meme; no próprio meme novo, não', { skip }, async () => {
  assert.deepEqual(await ganho(outra, async () => assert.equal((await POST('/api/links/direto', { id: 'xe-1', yt: 'AAAAAAAAAA1' }, 'outra')).status, 201)), [10, 5]);
  assert.deepEqual(await ganho(outra, async () => { await POST('/api/links/direto', { id: 'xe-1', yt: 'AAAAAAAAAA2' }, 'outra'); await muda('xe-1', { youtube_id: 'AAAAAAAAAA3' }, 'outra')(); }), [0, 0], 'de novo no mesmo meme');
  assert.deepEqual(await ganho(outra, muda('xe-2', { youtube_id: 'AAAAAAAAAA4' }, 'outra')), [10, 5], 'pelo painel também');
  assert.deepEqual(await ganho(outra, muda('xe-2', { titulo: 'Só o título' }, 'outra')), [0, 0]);
  assert.deepEqual(await ganho(dona, muda('xe-1', { youtube_id: 'AAAAAAAAAA5' }, 'dona')), [0, 0]);
});

test('pela fila: envio aprovado de admin também vale 25 XP', { skip }, async () => {
  await pessoa('moda1', 'moderador'); await pessoa('modb1', 'moderador');
  const [{ id }] = await q("INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada, status) VALUES ($1,'Envio de admin',2010,'TV','https://youtu.be/DDDDDDDDDD1','yt:DDDDDDDDDD1','aberto') RETURNING id", [dona]);
  const [xp] = await ganho(dona, async () => { for (const u of ['moda1', 'modb1']) assert.equal((await POST(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, u)).status, 200); });
  assert.equal(xp, 25);
});

test('moderar: admin e quem chegou pela patente ganham os mesmos 15 XP; quem enviou ganha 50', { skip }, async () => {
  const autor = await pessoa('autorx'), pat = await pessoa('patx');
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, 2600, 'teste', 'x')", [pat]); await q('UPDATE usuarios SET xp = (SELECT sum(valor) FROM eventos_xp WHERE usuario_id = $1) WHERE id = $1', [pat]);
  const [{ id }] = await q("INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada, status) VALUES ($1,'Meme enviado',2010,'TV','https://youtu.be/CCCCCCCCCC1','yt:CCCCCCCCCC1','aberto') RETURNING id", [autor]);
  const antes = [await saldo(dona), await saldo(pat), await saldo(autor)];
  for (const u of ['patx', 'dona']) { const r = await POST(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, u); assert.equal(r.status, 200, JSON.stringify(r.json)); }
  const dif = (await Promise.all([dona, pat, autor].map(saldo))).map((x, i) => [x[0] - antes[i][0], x[1] - antes[i][1]]);
  assert.deepEqual(dif, [[15, 0], [15, 0], [50, 25]]);
});
