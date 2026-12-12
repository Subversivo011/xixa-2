// Medalhas (conquistas): catálogo, verificação no servidor (retroativa), secretas, "não vistas" e vitrine do perfil.
// Contra Postgres descartável (pulado sem TEST_DB_NAME); o teste do catálogo roda sempre.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { MEDALHAS, NIVEIS, GRUPOS } from '../medalhas/catalogo.js';
import { publica } from '../medalhas/servico.js';

test('catálogo: ids únicos e estáveis, nível e grupo válidos, regra testável e id de verbete bem formado', () => {
  const ids = new Set();
  for (const x of MEDALHAS) {
    assert.match(x.id, /^[a-z0-9-]{2,40}$/, x.id);
    assert.ok(!ids.has(x.id), 'id repetido: ' + x.id); ids.add(x.id);
    assert.ok(NIVEIS.includes(x.nivel), x.id + ' nível'); assert.ok(GRUPOS.includes(x.grupo), x.id + ' grupo');
    assert.ok(x.nome && x.desc && x.emoji, x.id + ' textos');
    assert.equal(typeof x.regra, 'function');
    assert.equal(!!x.regra({}), false, x.id + ': sem métricas não ganha');
    // o verbete vive no banco (o acervo cresce pelo painel), então aqui só o formato do id
    assert.match(x.meme, /^[a-z0-9-]{2,80}$/, x.id + ': id do verbete');
  }
  assert.ok(MEDALHAS.some((x) => x.secreta), 'tem secreta');
  const sec = publica(MEDALHAS.find((x) => x.secreta), null);
  assert.equal(sec.nome, '???'); assert.equal(sec.emoji, null); assert.equal(sec.meme, null);
});

const skip = semBanco();
let db, s, n = 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const GET = (c, u) => s.get(c, como(u));
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const PATCH = (c, corpo, u) => s.patch(c, corpo, como(u));
const novo = async () => { const u = 'med' + (++n) + 'x'; const e = await GET('/api/eu', u); return { u, id: e.json.usuario.id }; };
const abrirPacotes = async (id, k) => {
  const [t] = await q('SELECT id FROM pacotes_tipo ORDER BY id LIMIT 1');
  for (let i = 0; i < k; i++) await q("INSERT INTO pacotes_abertos (usuario_id, tipo, cartas) VALUES ($1, $2, '[]')", [id, t.id]);
};
const darCartas = async (id, k, raridade) => {
  const cs = await q(`SELECT id FROM cartas ${raridade ? 'WHERE raridade = $2' : ''} ORDER BY colecao_id, numero LIMIT $1`, raridade ? [k, raridade] : [k]);
  for (const c of cs) await q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,1) ON CONFLICT DO NOTHING', [id, c.id]);
};
const ganhas = (r) => r.json.itens.filter((x) => x.ganha_em).map((x) => x.id).sort();

test('medalhas exigem login', { skip }, async () => {
  assert.equal((await s.get('/api/medalhas')).status, 401);
  assert.equal((await s.post('/api/medalhas/vistas', { ids: [] })).status, 401);
  assert.equal((await s.patch('/api/medalhas/destaque', { ids: [] })).status, 401);
});

test('GET /api/medalhas: conta nova sem medalha; o catálogo vem inteiro', { skip }, async () => {
  const a = await novo();
  const r = await GET('/api/medalhas', a.u);
  assert.equal(r.status, 200);
  assert.equal(r.json.total, MEDALHAS.length); assert.equal(r.json.itens.length, MEDALHAS.length);
  assert.deepEqual(r.json.nao_vistas, []); assert.deepEqual(r.json.destaque, []);
  for (const x of r.json.itens.filter((i) => i.secreta)) assert.equal(x.nome, '???');
});

test('verificação retroativa: quem já cumpria ganha tudo de uma vez, como "não vistas", e só uma vez', { skip }, async () => {
  const a = await novo();
  await abrirPacotes(a.id, 25);
  await darCartas(a.id, 1, 'Lendário');
  let r = await GET('/api/medalhas', a.u);
  for (const id of ['primeiro-pacote', 'pacotes-25', 'lendaria']) assert.ok(ganhas(r).includes(id), id);
  assert.ok(!ganhas(r).includes('pacotes-100'));
  assert.deepEqual(r.json.nao_vistas.slice().sort(), ganhas(r));
  // de novo: não duplica e a data de quando ganhou não muda
  const antes = r.json.itens.find((x) => x.id === 'primeiro-pacote').ganha_em;
  r = await GET('/api/medalhas', a.u);
  assert.equal(r.json.itens.find((x) => x.id === 'primeiro-pacote').ganha_em, antes);
  assert.equal((await q('SELECT count(*)::int AS n FROM medalhas_usuario WHERE usuario_id = $1', [a.id]))[0].n, ganhas(r).length);
});

test('POST /api/medalhas/vistas: marca só as da pessoa; ids desconhecidos ignorados; formato inválido = 422', { skip }, async () => {
  const a = await novo(), b = await novo();
  await abrirPacotes(a.id, 1); await abrirPacotes(b.id, 1);
  await GET('/api/medalhas', a.u); await GET('/api/medalhas', b.u);
  let r = await POST('/api/medalhas/vistas', { ids: ['primeiro-pacote', 'nao-existe'] }, a.u);
  assert.equal(r.status, 200); assert.equal(r.json.vistas, 1);
  assert.deepEqual((await GET('/api/medalhas', a.u)).json.nao_vistas, []);
  assert.deepEqual((await GET('/api/medalhas', b.u)).json.nao_vistas, ['primeiro-pacote'], 'não mexe na de outra pessoa');
  assert.equal((await POST('/api/medalhas/vistas', { ids: 'x' }, a.u)).status, 422);
  assert.equal((await POST('/api/medalhas/vistas', [1], a.u)).status, 400);
});

test('secreta: escondida até ganhar; madrugada vale pelo fuso do Brasil', { skip }, async () => {
  const a = await novo();
  let x = (await GET('/api/medalhas', a.u)).json.itens.find((i) => i.id === 'madrugada');
  assert.equal(x.nome, '???'); assert.equal(x.ganha_em, null);
  // 06:30 UTC = 03:30 em São Paulo
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref, criado_em) VALUES ($1, 10, 'visita_diaria', '2030-01-02', '2030-01-02T06:30:00Z') ON CONFLICT DO NOTHING", [a.id]);
  x = (await GET('/api/medalhas', a.u)).json.itens.find((i) => i.id === 'madrugada');
  assert.ok(x.ganha_em); assert.equal(x.nome, 'Que Viagem É Essa, Véi?'); assert.ok(x.emoji);
});

test('trocas, comunidade e coleção completa contam pelo servidor', { skip }, async () => {
  const a = await novo(), b = await novo();
  const [c1, c2] = (await q('SELECT id FROM cartas ORDER BY id LIMIT 2')).map((r) => r.id);
  await q(`INSERT INTO trocas (proponente_id, aceito_por, carta_oferecida, carta_pedida, status, expira_em, decidido_em)
           VALUES ($1, $2, $3, $4, 'aceita', now() + interval '1 day', now())`, [a.id, b.id, c1, c2]);
  await q("INSERT INTO recados (dono_id, autor_id, texto) SELECT $1, $2, 'oi ' || g FROM generate_series(1, 10) g", [b.id, a.id]);
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, 100, 'colecao_completa', 'x')", [a.id]);
  const r = await GET('/api/medalhas', a.u);
  for (const id of ['troca-1', 'recados-10', 'colecao-1']) assert.ok(ganhas(r).includes(id), id);
  assert.ok(ganhas(await GET('/api/medalhas', b.u)).includes('troca-1'), 'quem aceitou também ganha');
});

test('PATCH /api/medalhas/destaque: só medalhas que tem, até 3, sem repetir; aparece no perfil público', { skip }, async () => {
  const a = await novo(), b = await novo();
  await abrirPacotes(a.id, 25); await darCartas(a.id, 1, 'Lendário');
  await GET('/api/medalhas', a.u);
  assert.equal((await PATCH('/api/medalhas/destaque', { ids: ['mitica'] }, a.u)).status, 422, 'não tem');
  assert.equal((await PATCH('/api/medalhas/destaque', { ids: ['lendaria', 'lendaria'] }, a.u)).status, 422, 'repetida');
  assert.equal((await PATCH('/api/medalhas/destaque', { ids: ['a', 'b', 'c', 'd'] }, a.u)).status, 422, 'mais de 3');
  assert.equal((await PATCH('/api/medalhas/destaque', { ids: ['nao-existe'] }, a.u)).status, 422);
  const r = await PATCH('/api/medalhas/destaque', { ids: ['lendaria', 'primeiro-pacote'] }, a.u);
  assert.equal(r.status, 200); assert.deepEqual(r.json.destaque, ['lendaria', 'primeiro-pacote']);
  const p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.deepEqual(p.medalhas.destaque, ['lendaria', 'primeiro-pacote']); assert.equal(p.medalhas.destaque_escolhido, true);
  assert.equal(p.medalhas.ganhas, 3); assert.equal(p.medalhas.itens.length, MEDALHAS.length);
  assert.ok(!('nao_vistas' in p.medalhas), 'visitante não vê o que falta ver');
  // sem escolha: as mais recentes
  await PATCH('/api/medalhas/destaque', { ids: [] }, a.u);
  const p2 = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.equal(p2.medalhas.destaque.length, 3); assert.equal(p2.medalhas.destaque_escolhido, false);
  assert.ok(p2.medalhas.itens.find((x) => x.id === 'lendaria').pct > 0, 'porcentagem de quem tem');
});
