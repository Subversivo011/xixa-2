// Vídeos do YouTube que não tocam no site: aviso do player (público) e a lista do painel, com a conferência na API do YouTube.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';

const skip = semBanco();
let db, s, s2;
const T = { headers: { Authorization: 'Bearer segredo' } };
const fetchReal = globalThis.fetch;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { adminToken: 'segredo' });
  s2 = await servidor(db.pool, { adminToken: 'segredo', ytKey: 'chave-teste' });
});
after(async () => { if (skip) return; globalThis.fetch = fetchReal; await s.fechar(); await s2.fechar(); await db.fechar(); });
const umMeme = async () => (await db.pool.query("SELECT id, youtube_id FROM memes WHERE status = 'publicado' AND youtube_id IS NOT NULL ORDER BY id LIMIT 3")).rows;

test('aviso do player: grava para o link atual, soma repetidos, ignora código/meme inválido; troca de link some da lista', { skip }, async () => {
  const [a] = await umMeme();
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 })).status, 202);
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 })).status, 202);
  for (const ruim of [{ meme_id: a.id, codigo: 999 }, { meme_id: 'X Y', codigo: 150 }, { meme_id: a.id }]) assert.equal((await s.post('/api/videos-bloqueados', ruim)).status, 400);
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: 'nao-existe', codigo: 100 })).json.ok, false);
  assert.equal((await s.get('/api/admin/videos-bloqueados')).status, 401, 'lista só para admin');
  let l = (await s.get('/api/admin/videos-bloqueados', T)).json;
  const it = l.itens.find((x) => x.id === a.id);
  assert.equal(it.avisos, 2); assert.match(it.motivo, /restrição de idade/); assert.equal(it.fonte, 'site');
  await db.pool.query("UPDATE memes SET youtube_id = 'zzzzzzzzzzz' WHERE id = $1", [a.id]);
  l = (await s.get('/api/admin/videos-bloqueados', T)).json;
  assert.ok(!l.itens.some((x) => x.id === a.id), 'link trocado: o aviso antigo não vale mais');
  await db.pool.query('UPDATE memes SET youtube_id = $2 WHERE id = $1', [a.id, a.youtube_id]);
});

test('conferir no YouTube: sem chave avisa; com chave lista removidos, sem incorporação e com restrição de idade', { skip }, async () => {
  const sem = (await s.get('/api/admin/videos-bloqueados?conferir=1', T)).json;
  assert.equal(sem.conferido, false); assert.match(sem.erro, /YT_API_KEY/);
  const [, b, c] = await umMeme();
  globalThis.fetch = async (u, o) => {
    if (!String(u).startsWith('https://www.googleapis.com/youtube/v3/videos')) return fetchReal(u, o);
    const ids = new URL(u).searchParams.get('id').split(',');
    const items = ids.filter((id) => id !== b.youtube_id).map((id) => ({ id, status: { privacyStatus: 'public', embeddable: id !== c.youtube_id }, contentDetails: { contentRating: {} } }));
    return new Response(JSON.stringify({ items }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const r = (await s2.get('/api/admin/videos-bloqueados?conferir=1', T)).json;
  globalThis.fetch = fetchReal;
  assert.equal(r.conferido, true, JSON.stringify(r));
  assert.equal(r.itens.find((x) => x.id === b.id).motivo, 'removido ou privado');
  assert.equal(r.itens.find((x) => x.id === c.id).motivo, 'o dono desligou a incorporação');
  assert.equal(r.itens.find((x) => x.id === c.id).fonte, 'YouTube');
});
