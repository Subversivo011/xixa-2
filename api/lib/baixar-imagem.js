// Baixa uma imagem por link (para o envio e o painel aceitarem "colar o link da imagem"), com proteção contra SSRF:
// só http(s), porta padrão, nenhum endereço interno (o nome é resolvido e TODOS os IPs conferidos), no máximo 3
// redirecionamentos (cada um conferido de novo), 10 MB e 10 s. Qualquer formato que o sharp lê (gif, avif, bmp, tiff…)
// vira PNG estático antes de ir para otimizarImagem (que só aceita jpeg, png e webp).
import { lookup } from 'node:dns/promises';
import net from 'node:net';
import sharp from 'sharp';
import { ErroImagem } from './imagens.js';
import { detectarImagem } from '../mcp/imagem.js';

export const MAX_BAIXAR = 10 * 1024 * 1024;
let busca = (...a) => globalThis.fetch(...a);
let resolver = (h) => lookup(h, { all: true });
/** Teste: troca o fetch e o DNS (sem rede). */
export function usarRedeImagem({ fetch, dns } = {}) { if (fetch) busca = fetch; if (dns) resolver = dns; }

const privado = (ip) => {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith('::ffff:')) return privado(v.slice(7));
  return v === '::' || v === '::1' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb');
};

async function conferir(u) {
  let url;
  try { url = new URL(u); } catch { throw new ErroImagem('link inválido'); }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw new ErroImagem('use um link http(s) da imagem');
  if (url.port && !['80', '443'].includes(url.port)) throw new ErroImagem('link com porta não é aceito');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) throw new ErroImagem('esse endereço não é aceito');
  const ips = net.isIP(host) ? [{ address: host }] : await resolver(host).catch(() => []);
  if (!ips.length) throw new ErroImagem('não encontrei esse site');
  if (ips.some((x) => privado(x.address))) throw new ErroImagem('esse endereço não é aceito');
  return url;
}

/** Devolve um Buffer (jpeg, png ou webp) pronto para otimizarImagem, ou lança ErroImagem com mensagem em pt-BR. */
export async function baixarImagem(link, { tempo = 10000 } = {}) {
  let url = await conferir(String(link || '').trim());
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), tempo);
  try {
    let r;
    for (let i = 0; ; i++) {
      r = await busca(url.href, { redirect: 'manual', signal: ctl.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; naosalvo)', accept: 'image/*' } });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
        if (i >= 3) throw new ErroImagem('o link redireciona demais');
        url = await conferir(new URL(r.headers.get('location'), url).href); continue;
      }
      break;
    }
    if (!r.ok) throw new ErroImagem('não consegui baixar a imagem desse link (o site respondeu ' + r.status + ')');
    const tipo = String(r.headers.get('content-type') || '').toLowerCase();
    if (tipo && !tipo.startsWith('image/') && !tipo.startsWith('application/octet-stream')) throw new ErroImagem('esse link não é de uma imagem (abra a imagem e copie o endereço dela)');
    if (Number(r.headers.get('content-length') || 0) > MAX_BAIXAR) throw new ErroImagem('imagem maior que 10 MB');
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BAIXAR) throw new ErroImagem('imagem maior que 10 MB');
    if (!buf.length) throw new ErroImagem('a imagem veio vazia');
    if (detectarImagem(buf)) return buf;
    try { return await sharp(buf, { limitInputPixels: 40_000_000, animated: false }).png().toBuffer(); } catch { throw new ErroImagem('esse link não é de uma imagem que eu consiga ler'); }
  } catch (e) {
    if (e instanceof ErroImagem) throw e;
    throw new ErroImagem(e.name === 'AbortError' ? 'o site da imagem demorou demais' : 'não consegui baixar a imagem desse link');
  } finally { clearTimeout(t); }
}
