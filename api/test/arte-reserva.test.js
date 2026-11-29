// Reserva de carta para produzir a arte (migração 033): 48 h "em produção por @apelido", vence sozinha, uma ativa por carta,
// no máximo 3 por pessoa, cooldown depois de desistir, enviar a arte conclui a reserva. Postgres descartável (pulado sem TEST_DB_NAME).
// Login = auth-stub (X-Test-User). O S3 é um servidor HTTP falso em memória (como em arte-carta.test.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import sharp from 'sharp';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { excluirConta } from '../lib/lgpd.js';
import { HORAS_RESERVA, MAX_RESERVAS, ESPERA_RESERVA_HORAS } from '../routes/arte-carta.js';

const skip = semBanco();
let db, s, falso;
const objetos = new Map();
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const chave = (url) => decodeURIComponent(url.replace(/^\/[^/]+\//, ''));

before(async () => {
  if (skip) return;
  falso = http.createServer((req, res) => {
    const partes = []; req.on('data', (c) => partes.push(c));
    req.on('end', () => {
      const k = chave(req.url.split('?')[0]);
      if (req.method === 'PUT') { objetos.set(k, Buffer.concat(partes)); res.writeHead(200); return res.end(); }
      if (req.method === 'DELETE') { objetos.delete(k); res.writeHead(204); return res.end(); }
      if (req.method === 'GET') { const o = objetos.get(k); if (!o) { res.writeHead(404); return res.end(); } res.writeHead(200); return res.end(o); }
      res.writeHead(405); res.end();
    });
  });
  await new Promise((ok) => falso.listen(0, '127.0.0.1', ok));
  Object.assign(process.env, { S3_ENDPOINT: `http://127.0.0.1:${falso.address().port}`, S3_BUCKET: 'naosalvo', S3_REGION: 'eu-south', S3_ACCESS_KEY: 'ACESSOTESTE', S3_SECRET_KEY: 'SEGREDOTESTE' });
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }), auth: { origemSite: 'https://naosalvo.teste' } });
});
after(async () => {
  if (skip) return;
  for (const k of ['S3_ENDPOINT', 'S3_BUCKET', 'S3_REGION', 'S3_ACCESS_KEY', 'S3_SECRET_KEY']) delete process.env[k];
  await s.fechar(); await db.fechar(); await new Promise((ok) => { falso.closeAllConnections?.(); falso.close(ok); });
});

let n = 0;
async function pessoa() {
  const u = `reserva${++n}x`;
  const e = await s.get('/api/eu', como(u));
  return { u, id: e.json.usuario.id, apelido: e.json.usuario.apelido };
}
/** carta sem arte e sem nenhuma reserva, nunca repetida entre chamadas (os testes compartilham o banco) */
const usadas = new Set();
async function carta() {
  const r = await q(`SELECT c.id FROM cartas c WHERE c.imagem IS NULL AND c.id <> ALL($1::text[])
      AND NOT EXISTS (SELECT 1 FROM reservas_arte_carta r WHERE r.carta_id = c.id)
      AND NOT EXISTS (SELECT 1 FROM envios_arte_carta e WHERE e.carta_id = c.id) ORDER BY c.id LIMIT 1`, [[...usadas]]);
  usadas.add(r[0].id);
  return r[0].id;
}
const reservar = (u, c) => s.post('/api/arte/reservas', { carta: c }, u ? como(u) : {});
const cancelar = (u, id) => s.del('/api/arte/reservas/' + id, como(u));
const jpeg = () => sharp({ create: { width: 600, height: 800, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 50 } } }).jpeg({ quality: 90 }).toBuffer();
const enviar = (u, c, corpo) => fetch(`${s.base}/api/arte/envios?carta=${encodeURIComponent(c)}`, { method: 'POST', headers: { ...como(u).headers, 'Content-Type': 'image/jpeg' }, body: corpo });
const estadoDe = async (id) => (await q('SELECT status FROM reservas_arte_carta WHERE id = $1', [id]))[0].status;
/** a carta na lista (filtra pela coleção dela e percorre as páginas) */
async function naLista(u, c) {
  const col = (await q('SELECT colecao_id FROM cartas WHERE id = $1', [c]))[0].colecao_id;
  for (let pagina = 1; pagina < 40; pagina++) {
    const r = (await s.get(`/api/arte/cartas?limite=50&pagina=${pagina}&colecao_id=${col}`, como(u))).json;
    const achou = r.itens.find((x) => x.id === c);
    if (achou) return achou;
    if (r.itens.length < 50) return null;
  }
  return null;
}

test('constantes: 48 h, 3 reservas, 24 h de espera', () => {
  assert.equal(HORAS_RESERVA, 48); assert.equal(MAX_RESERVAS, 3); assert.equal(ESPERA_RESERVA_HORAS, 24);
});

test('login obrigatório: sem sessão 401 ao reservar, listar e cancelar', { skip }, async () => {
  assert.equal((await reservar(null, 'x-1')).status, 401);
  assert.equal((await s.get('/api/arte/reservas')).status, 401);
  assert.equal((await s.del('/api/arte/reservas/1')).status, 401);
});

test('reservar: 201 com prazo de 48 h; a lista mostra reserva.minha para o dono e só o @apelido (sem id) para os outros', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  const r = await reservar(a.u, c);
  assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal(r.json.carta_id, c);
  const horas = (new Date(r.json.expira_em) - new Date(r.json.criado_em)) / 3600000;
  assert.ok(Math.abs(horas - 48) < 0.01, 'prazo ' + horas);
  const dele = await naLista(a.u, c);
  assert.equal(dele.reserva.minha, true); assert.equal(dele.reserva.apelido, a.apelido); assert.equal(dele.reserva.id, r.json.id);
  const outro = await naLista(b.u, c);
  assert.equal(outro.reserva.minha, false); assert.equal(outro.reserva.apelido, a.apelido);
  assert.equal(outro.reserva.id, undefined, 'não revela o id da reserva alheia');
  const minhas = (await s.get('/api/arte/reservas', como(a.u))).json.itens;
  assert.ok(minhas.some((x) => x.carta_id === c && x.id === r.json.id));
  assert.ok(!(await s.get('/api/arte/reservas', como(b.u))).json.itens.some((x) => x.carta_id === c));
  assert.equal((await reservar(a.u, c)).status, 409, 'reservar de novo a mesma carta');
});

test('outra pessoa não reserva (409 cita @apelido) nem envia arte (409, nada vai ao S3)', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  assert.equal((await reservar(a.u, c)).status, 201);
  const r2 = await reservar(b.u, c);
  assert.equal(r2.status, 409); assert.match(r2.json.erro, new RegExp('@' + a.apelido));
  const antes = objetos.size;
  const e = await enviar(b.u, c, await jpeg());
  assert.equal(e.status, 409); assert.match((await e.json()).erro, new RegExp('em produção por @' + a.apelido));
  assert.equal(objetos.size, antes, 'nada gravado no S3');
  assert.equal((await q('SELECT count(*)::int AS n FROM envios_arte_carta WHERE carta_id = $1', [c]))[0].n, 0);
});

test('o dono envia a arte: 201 e a reserva vira concluida', { skip }, async () => {
  const a = await pessoa(), c = await carta();
  const r = await reservar(a.u, c);
  const e = await enviar(a.u, c, await jpeg());
  assert.equal(e.status, 201, await e.text());
  assert.equal(await estadoDe(r.json.id), 'concluida');
  assert.ok(!(await s.get('/api/arte/reservas', como(a.u))).json.itens.some((x) => x.carta_id === c));
  assert.equal((await naLista(a.u, c)).reserva, null, 'carta sem reserva depois de enviada');
});

test('cancelar: dono 200, outra pessoa 404 (não revela), de novo 404; cooldown de 24 h para reservar a mesma carta', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  const r = await reservar(a.u, c);
  assert.equal((await cancelar(b.u, r.json.id)).status, 404);
  assert.equal(await estadoDe(r.json.id), 'ativa');
  assert.equal((await cancelar(a.u, r.json.id)).status, 200);
  assert.equal(await estadoDe(r.json.id), 'cancelada');
  assert.equal((await cancelar(a.u, r.json.id)).status, 404);
  const de_novo = await reservar(a.u, c);
  assert.equal(de_novo.status, 409); assert.match(de_novo.json.erro, /24 h/);
  assert.equal((await reservar(b.u, c)).status, 201, 'outra pessoa pode reservar na hora');
  // passadas as 24 h a própria pessoa volta a poder (a carta da outra pessoa fica livre de novo)
  await q("UPDATE reservas_arte_carta SET encerrada_em = now() - interval '25 hours' WHERE id = $1", [r.json.id]);
  await q("UPDATE reservas_arte_carta SET status = 'cancelada', encerrada_em = now() WHERE carta_id = $1 AND usuario_id = $2 AND status = 'ativa'", [c, b.id]);
  assert.equal((await reservar(a.u, c)).status, 201);
});

test('vencimento: expira_em no passado = carta livre na lista; outra pessoa reserva e a antiga fica expirada; o dono antigo espera 24 h', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  const r = await reservar(a.u, c);
  await q("UPDATE reservas_arte_carta SET criado_em = now() - interval '49 hours', expira_em = now() - interval '1 hour' WHERE id = $1", [r.json.id]);
  assert.equal((await naLista(b.u, c)).reserva, null, 'vencida não aparece');
  assert.ok(!(await s.get('/api/arte/reservas', como(a.u))).json.itens.some((x) => x.carta_id === c), 'nem nas reservas do dono');
  const nova = await reservar(b.u, c);
  assert.equal(nova.status, 201, JSON.stringify(nova.json));
  assert.equal(await estadoDe(r.json.id), 'expirada');
  assert.equal((await naLista(a.u, c)).reserva.apelido, b.apelido);
  // quem deixou vencer também espera: com a carta livre outra vez, o ex-dono recebe o cooldown
  await q("UPDATE reservas_arte_carta SET status = 'cancelada', encerrada_em = now() WHERE id = $1", [nova.json.id]);
  const volta = await reservar(a.u, c);
  assert.equal(volta.status, 409); assert.match(volta.json.erro, /24 h/);
});

test('vencida não bloqueia o envio de outra pessoa', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  const r = await reservar(a.u, c);
  await q("UPDATE reservas_arte_carta SET criado_em = now() - interval '49 hours', expira_em = now() - interval '1 hour' WHERE id = $1", [r.json.id]);
  const e = await enviar(b.u, c, await jpeg());
  assert.equal(e.status, 201, await e.text());
});

test('limite: no máximo 3 reservas ativas por pessoa; cancelar libera vaga', { skip }, async () => {
  const a = await pessoa(), ids = [];
  for (let i = 0; i < MAX_RESERVAS; i++) { const r = await reservar(a.u, await carta()); assert.equal(r.status, 201); ids.push(r.json.id); }
  const quarta = await reservar(a.u, await carta());
  assert.equal(quarta.status, 409); assert.match(quarta.json.erro, /3 reservas/);
  assert.equal((await cancelar(a.u, ids[0])).status, 200);
  assert.equal((await reservar(a.u, await carta())).status, 201);
});

test('carta com arte aprovada 409; carta inexistente 404; corpo inválido 400', { skip }, async () => {
  const a = await pessoa(), c = await carta();
  await q("UPDATE cartas SET imagem = 'midias/carta-teste-reserva.webp' WHERE id = $1", [c]);
  try { assert.equal((await reservar(a.u, c)).status, 409); } finally { await q('UPDATE cartas SET imagem = NULL WHERE id = $1', [c]); }
  assert.equal((await reservar(a.u, 'nao-existe-99')).status, 404);
  for (const ruim of [{}, { carta: '' }, { carta: 'A/B' }, { carta: 5 }, []])
    assert.equal((await s.post('/api/arte/reservas', ruim, como(a.u))).status, 400, JSON.stringify(ruim));
});

test('corrida: duas reservas simultâneas da mesma carta -> uma 201 e outra 409', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  const [x, y] = await Promise.all([reservar(a.u, c), reservar(b.u, c)]);
  assert.deepEqual([x.status, y.status].sort(), [201, 409]);
  assert.equal((await q("SELECT count(*)::int AS n FROM reservas_arte_carta WHERE carta_id = $1 AND status = 'ativa'", [c]))[0].n, 1);
});

test('corrida: várias reservas da mesma pessoa ao mesmo tempo respeitam o limite de 3', { skip }, async () => {
  const a = await pessoa(), cs = [];
  for (let i = 0; i < 5; i++) cs.push(await carta());
  const rs = await Promise.all(cs.map((c) => reservar(a.u, c)));
  assert.equal(rs.filter((r) => r.status === 201).length, MAX_RESERVAS, rs.map((r) => r.status).join());
});

test('exclusão de conta (LGPD): as reservas da pessoa somem e a carta volta ao normal', { skip }, async () => {
  const a = await pessoa(), b = await pessoa(), c = await carta();
  assert.equal((await reservar(a.u, c)).status, 201);
  await excluirConta({ pool: db.pool, usuario: { id: a.id }, adminToken: '' }, a.apelido);
  assert.equal((await q('SELECT count(*)::int AS n FROM reservas_arte_carta WHERE usuario_id = $1', [a.id]))[0].n, 0);
  assert.equal((await naLista(b.u, c)).reserva, null);
  assert.equal((await reservar(b.u, c)).status, 201);
});
