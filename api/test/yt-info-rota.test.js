// /api/yt-info só responde por vídeos do acervo (endpoint público não serve de proxy do YouTube para qualquer id).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { semBanco, bancoDeTeste, servidor } from './helpers.js';
import { usarBuscaYt, limparCacheYt } from '../routes/yt.js';

const skip = semBanco();
let db, s;
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('yt-info: ids fora do acervo não chegam ao YouTube', { skip }, async () => {
  limparCacheYt();
  await db.pool.query("UPDATE memes SET youtube_id = 'AAAAAAAAAAA' WHERE id = (SELECT id FROM memes WHERE status <> 'removido' LIMIT 1)");
  const pedidos = [];
  usarBuscaYt(async (u) => { pedidos.push(decodeURIComponent(u)); return { ok: true, json: async () => ({ author_name: 'Canal', author_url: 'https://www.youtube.com/@c' }) }; });
  const r = await s.get('/api/yt-info?ids=AAAAAAAAAAA,ZZZZZZZZZZZ');
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.json), ['AAAAAAAAAAA']);
  // sem chave são 2 pedidos para o id do acervo (oEmbed e a página do canal, para a foto) e nenhum para o de fora
  assert.deepEqual(pedidos, [
    'https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=AAAAAAAAAAA',
    'https://www.youtube.com/@c',
  ]);
  const vazio = await s.get('/api/yt-info?ids=YYYYYYYYYYY');
  assert.deepEqual(vazio.json, {});
});
