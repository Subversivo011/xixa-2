// /api/yt-info: canal (nome e foto) e duração dos vídeos do YouTube, para a linha do tempo imersiva. Sem rede: fetch falso.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { infoYt, usarBuscaYt, limparCacheYt } from '../routes/yt.js';

const resp = (corpo, ok = true) => ({ ok, json: async () => corpo, text: async () => (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)) });
beforeEach(() => limparCacheYt());

test('sem chave: nome e link do canal pelo oEmbed; foto e duração ficam vazias; vídeo fora do ar não entra', async () => {
  const pedidos = [];
  usarBuscaYt(async (u) => { pedidos.push(u); if (u === 'https://www.youtube.com/@vitico') return resp('', false); if (/AAAAAAAAAAA/.test(decodeURIComponent(u))) return resp({ author_name: 'Vítico', author_url: 'https://www.youtube.com/@vitico' }); return resp({}, false); });
  const r = await infoYt('', ['AAAAAAAAAAA', 'BBBBBBBBBBB']);
  assert.deepEqual(r, { AAAAAAAAAAA: { canal: 'Vítico', canal_url: 'https://www.youtube.com/@vitico', foto: null, duracao: null } });
  assert.ok(pedidos.every((u) => u.startsWith('https://www.youtube.com/oembed?') || u === 'https://www.youtube.com/@vitico'));
  // cache: não pede de novo
  const n = pedidos.length; await infoYt('', ['AAAAAAAAAAA', 'BBBBBBBBBBB']); assert.equal(pedidos.length, n);
});

test('com chave: duração, canal e foto pela API do YouTube (foto só de domínio do YouTube)', async () => {
  usarBuscaYt(async (u) => {
    if (u.includes('/videos?')) return resp({ items: [{ id: 'CCCCCCCCCCC', snippet: { channelTitle: 'Canal X', channelId: 'UC1' }, contentDetails: { duration: 'PT3M17S' } },
      { id: 'DDDDDDDDDDD', snippet: { channelTitle: 'Canal Y', channelId: 'UC2' }, contentDetails: { duration: 'PT1H2M3S' } }] });
    return resp({ items: [{ id: 'UC1', snippet: { thumbnails: { default: { url: 'https://yt3.ggpht.com/abc=s88' } } } }, { id: 'UC2', snippet: { thumbnails: { default: { url: 'https://malicioso.com/x.png' } } } }] });
  });
  const r = await infoYt('chave', ['CCCCCCCCCCC', 'DDDDDDDDDDD']);
  assert.deepEqual(r.CCCCCCCCCCC, { canal: 'Canal X', canal_url: 'https://www.youtube.com/channel/UC1', foto: 'https://yt3.ggpht.com/abc=s88', duracao: 197 });
  assert.equal(r.DDDDDDDDDDD.duracao, 3723); assert.equal(r.DDDDDDDDDDD.foto, null);
});

test('rede caída não quebra: devolve vazio', async () => {
  usarBuscaYt(async () => { throw new Error('sem rede'); });
  assert.deepEqual(await infoYt('', ['EEEEEEEEEEE']), {});
});

test('sem chave: a foto do canal vem da página pública do canal (og:image), só de domínio do YouTube', async () => {
  usarBuscaYt(async (u) => {
    if (u.startsWith('https://www.youtube.com/oembed?')) return resp({ author_name: decodeURIComponent(u).includes('FFFFFFFFFFF') ? 'Canal F' : 'Canal G', author_url: decodeURIComponent(u).includes('FFFFFFFFFFF') ? 'https://www.youtube.com/@f' : 'https://www.youtube.com/@g' });
    if (u === 'https://www.youtube.com/@f') return resp('<html><meta property="og:image" content="https://yt3.googleusercontent.com/abc=s900-c-k-c0x00ffffff-no-rj"></html>');
    return resp('<meta property="og:image" content="https://malicioso.com/x.png">');
  });
  const r = await infoYt('', ['FFFFFFFFFFF', 'GGGGGGGGGGG']);
  assert.equal(r.FFFFFFFFFFF.foto, 'https://yt3.googleusercontent.com/abc=s88-c-k-c0x00ffffff-no-rj');
  assert.equal(r.GGGGGGGGGGG.foto, null);
});

test('sem chave: acha a foto do canal mesmo com o og:image depois de 900 mil caracteres (a página real do canal tem mais de 1 MB)', async () => {
  usarBuscaYt(async (u) => {
    if (u.startsWith('https://www.youtube.com/oembed?')) return resp({ author_name: 'Demétrio Souza', author_url: 'https://www.youtube.com/@Dem%C3%A9trioSouza' });
    if (u === 'https://www.youtube.com/@Dem%C3%A9trioSouza') return resp('<html><head>' + 'x'.repeat(920000) + '<meta property="og:image" content="https://yt3.googleusercontent.com/A8z=s900-c-k-c0x00ffffff-no-rj"></head></html>');
    return resp('', false);
  });
  const r = await infoYt('', ['uKQ1yORqZe4']);
  assert.equal(r.uKQ1yORqZe4.foto, 'https://yt3.googleusercontent.com/A8z=s88-c-k-c0x00ffffff-no-rj');
});
