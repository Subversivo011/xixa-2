// Vídeo de post do X no player do site: o link do post vira o arquivo do vídeo (video.twimg.com) + capa.
// 1. idDoPostX aceita x.com/twitter.com, com /video/1 ("Copiar link do vídeo") e parâmetros; recusa o resto;
// 2. videoDoX escolhe o mp4 de maior qualidade até 720p, valida os domínios e devolve null em qualquer falha;
// 3. painel: criar/editar com link do X guarda o vídeo; trocar para outra rede limpa; /api/memes devolve os campos.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { idDoPostX, videoDoX, usarBuscaX } from '../lib/video-x.js';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';

const resposta = (corpo, ok = true) => async () => ({ ok, json: async () => corpo });
const POST = {
  mediaDetails: [{
    type: 'video', media_url_https: 'https://pbs.twimg.com/amplify_video_thumb/1/img/capa.jpg', original_info: { width: 720, height: 1280 },
    video_info: { variants: [
      { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/amplify_video/1/pl/x.m3u8' },
      { content_type: 'video/mp4', bitrate: 256000, url: 'https://video.twimg.com/amplify_video/1/vid/avc1/320x568/a.mp4?tag=14' },
      { content_type: 'video/mp4', bitrate: 950000, url: 'https://video.twimg.com/amplify_video/1/vid/avc1/720x1280/b.mp4?tag=14' },
      { content_type: 'video/mp4', bitrate: 2176000, url: 'https://video.twimg.com/amplify_video/1/vid/avc1/1080x1920/c.mp4?tag=14' },
      { content_type: 'video/mp4', bitrate: 9000000, url: 'https://malicioso.example/v.mp4' }
    ] }
  }]
};

test('idDoPostX: links de post do X (inclusive o "Copiar link do vídeo")', () => {
  assert.equal(idDoPostX('https://x.com/qqrmeme/status/2096385473044160925'), '2096385473044160925');
  assert.equal(idDoPostX('https://x.com/qqrmeme/status/2096385473044160925/video/1'), '2096385473044160925');
  assert.equal(idDoPostX('https://twitter.com/a_b/status/123456789?s=20'), '123456789');
  assert.equal(idDoPostX('https://www.tiktok.com/@a/video/123'), null);
  assert.equal(idDoPostX('https://x.com/qqrmeme'), null);
  assert.equal(idDoPostX('https://x.com.malicioso.example/a/status/123456'), null);
});

test('videoDoX: maior qualidade até 720p, só domínios do X, null em falha', async () => {
  const v = await videoDoX('https://x.com/a/status/123456', { buscar: resposta(POST) });
  assert.deepEqual(v, { arquivo: 'https://video.twimg.com/amplify_video/1/vid/avc1/720x1280/b.mp4?tag=14', capa: 'https://pbs.twimg.com/amplify_video_thumb/1/img/capa.jpg', largura: 720, altura: 1280 });
  assert.equal(await videoDoX('https://x.com/a/status/123456', { buscar: resposta({ mediaDetails: [{ type: 'photo' }] }) }), null, 'post sem vídeo');
  assert.equal(await videoDoX('https://x.com/a/status/123456', { buscar: resposta({}, false) }), null, 'X respondeu erro');
  assert.equal(await videoDoX('https://x.com/a/status/123456', { buscar: async () => { throw new Error('rede'); } }), null, 'sem rede');
  assert.equal(await videoDoX('https://x.com/a/status/123456', { buscar: () => new Promise(() => {}), tempo: 50 }), null, 'demorou');
  assert.equal(await videoDoX('https://www.tiktok.com/@a/video/1', { buscar: resposta(POST) }), null, 'não é do X');
});

const skip = semBanco();
let db, s;
const T = { headers: { Authorization: 'Bearer segredo' } };
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { adminToken: 'segredo' }); });
after(async () => { usarBuscaX(null); if (skip) return; await s.fechar(); await db.fechar(); });
const campos = async (id) => (await db.pool.query('SELECT video_arquivo, video_capa, video_largura, video_altura FROM memes WHERE id = $1', [id])).rows[0];

test('painel: link do X guarda o vídeo; trocar de rede limpa; o site recebe os campos', { skip }, async () => {
  usarBuscaX(resposta(POST));
  const r = await s.post('/api/admin/memes', { id: 'meme-do-x', titulo: 'Do X', ano: 2025, categoria: 'Zoeira', raridade: 'Comum', video_url: 'https://x.com/qqrmeme/status/2096385473044160925/video/1' }, T);
  assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.deepEqual(await campos('meme-do-x'), { video_arquivo: 'https://video.twimg.com/amplify_video/1/vid/avc1/720x1280/b.mp4?tag=14', video_capa: 'https://pbs.twimg.com/amplify_video_thumb/1/img/capa.jpg', video_largura: 720, video_altura: 1280 });
  const pub = (await s.get('/api/memes/meme-do-x')).json;
  assert.equal(pub.video_arquivo, 'https://video.twimg.com/amplify_video/1/vid/avc1/720x1280/b.mp4?tag=14'); assert.equal(pub.video_altura, 1280);
  // X fora do ar ao editar outro campo: o vídeo guardado continua
  usarBuscaX(async () => { throw new Error('rede'); });
  assert.equal((await s.patch('/api/admin/memes/meme-do-x', { titulo: 'Do X 2' }, T)).status, 200);
  assert.ok((await campos('meme-do-x')).video_arquivo);
  // trocou para TikTok: limpa
  assert.equal((await s.patch('/api/admin/memes/meme-do-x', { video_url: 'https://www.tiktok.com/@a/video/7000000000000000000' }, T)).status, 200);
  assert.deepEqual(await campos('meme-do-x'), { video_arquivo: null, video_capa: null, video_largura: null, video_altura: null });
  // o banco recusa endereço fora do X
  await assert.rejects(db.pool.query("UPDATE memes SET video_arquivo = 'https://malicioso.example/v.mp4' WHERE id = 'meme-do-x'"));
});
