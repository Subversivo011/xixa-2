// Recusa de meme: os motivos prontos e o aviso para quem tenta mandar de novo o que já foi recusado (o mesmo link ou a mesma imagem).
import sharp from 'sharp';
import { youtubeId, videoDeRede, normalizarUrl } from './envios.js';

// [id, texto que a pessoa lê, trava]. trava: não dá para mandar de novo; sem trava, só avisa (o caso pode ter mudado).
// O painel (seppzone/admin.js, RECUSA_MOTIVOS) mostra os mesmos, com a explicação de cada um.
export const MOTIVOS_RECUSA = [
  ['nao-brasileiro', 'Não é brasileiro', true],
  ['nao-meme', 'Não é um meme', true],
  ['ofensivo', 'Conteúdo ofensivo ou preconceituoso', true],
  ['improprio', 'Conteúdo sexual ou violento demais', true],
  ['autopromocao', 'Autopromoção', true],
  ['propaganda', 'É propaganda ou spam', true],
  ['falso', 'Informação falsa ou montagem enganosa', true],
  ['pouco-conhecido', 'Ainda não é conhecido o bastante', false],
  ['fora-do-ar', 'O vídeo não abre ou foi apagado', false],
  ['qualidade', 'Qualidade muito ruim', false],
  ['sem-contexto', 'Não deu para entender o meme', false],
  ['outro', null, false] // o texto é o que o moderador escreve
];
const POR_ID = new Map(MOTIVOS_RECUSA.map(([id, texto, trava]) => [id, { texto, trava }]));
export const recusaTrava = (tipo) => !!POR_ID.get(tipo)?.trava;

/** { tipo, motivo } do voto de recusa: o texto pronto + o que o moderador escreveu. { erro } se o motivo não existe ou "outro" veio vazio. */
export function motivoDaRecusa(tipo, detalhe) {
  if (tipo == null || tipo === '') return { tipo: null, motivo: detalhe };
  const m = POR_ID.get(tipo); if (!m) return { erro: 'motivo desconhecido' };
  if (!m.texto && (!detalhe || detalhe.length < 3)) return { erro: 'escreva o motivo (pelo menos 3 letras)' };
  return { tipo, motivo: m.texto ? (detalhe ? `${m.texto}. ${detalhe}` : m.texto).slice(0, 300) : detalhe };
}

const LADO = 32, G = 4;
/** Impressão da imagem: uma miniatura cinza de 32×32 pontos (Buffer). null se a imagem é lisa demais para comparar. */
export async function impressaoDaImagem(buf) {
  try {
    const n = LADO * G, p = await sharp(buf).flatten({ background: '#fff' }).greyscale().resize(n, n, { fit: 'fill' }).raw().toBuffer();
    const soma = new Float64Array(LADO * LADO);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) soma[Math.floor(y / G) * LADO + Math.floor(x / G)] += p[y * n + x] / (G * G);
    const media = soma.reduce((a, b) => a + b, 0) / soma.length, desvio = Math.sqrt(soma.reduce((a, b) => a + (b - media) ** 2, 0) / soma.length);
    return desvio < 4 ? null : Buffer.from(soma.map(Math.round));
  } catch { return null; }
}
/** { geral, pico }: diferença média entre as duas e a do ponto que mais mudou (0 a 255). */
export function diferenca(a, b) {
  let s = 0, pico = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); s += d * d; if (d > pico) pico = d; }
  return { geral: Math.sqrt(s / a.length), pico };
}
// a mesma imagem em outro tamanho ou compressão muda pouco em todo lugar; o mesmo modelo com outra legenda muda muito num canto só.
// Só a primeira conta como igual; a segunda é "parecida" e nunca trava
export const igual = (d) => d.geral <= 5 && d.pico <= 24, parecida = (d) => d.geral <= 10;

export async function guardarImpressao(pool, caminho, buf) {
  const h = await impressaoDaImagem(buf);
  if (h) await pool.query('INSERT INTO impressoes_imagem (caminho, impressao) VALUES ($1,$2) ON CONFLICT DO NOTHING', [caminho, h]);
  return h;
}

const resposta = (e, usuarioId, soParecida = false) => {
  const m = e.motivo_tipo && POR_ID.get(e.motivo_tipo);
  return { motivo: e.motivo || null, trava: !!(m && m.trava) && !soParecida, parecida: soParecida, meu: Number(e.usuario_id) === Number(usuarioId), em: e.decidido_em };
};
const COLUNAS = 'e.usuario_id, e.motivo, e.motivo_tipo, e.decidido_em';

/** Recusa anterior do mesmo link (em qualquer formato: youtu.be, twitter.com, link com minuto…), ou null. */
export async function recusaDoLink(db, url, usuarioId) {
  const norm = url && normalizarUrl(url); if (!norm) return null;
  const yt = youtubeId(url), rede = yt ? null : videoDeRede(url);
  // nas redes o que vale é o código do post (o endereço muda: twitter.com, /p/ e /reel/, com ou sem o perfil)
  const cod = rede && rede.rede !== 'facebook' ? new URL(rede.url).pathname.split('/').filter(Boolean).pop().toLowerCase() : null;
  const casa = cod ? { x: 'x\\.com|twitter\\.com', instagram: 'instagram\\.com', tiktok: 'tiktok\\.com' }[rede.rede] : null;
  const { rows: [e] } = await db.query(
    `SELECT ${COLUNAS} FROM envios e WHERE e.status = 'rejeitado' AND e.tipo <> 'tweet' AND (e.url_normalizada = $1 ${cod ? "OR (e.url_normalizada ~ $2 AND $3 = ANY(string_to_array(e.url_normalizada, '/')))" : ''})
      ORDER BY e.decidido_em DESC NULLS LAST, e.id DESC LIMIT 1`, cod ? [norm, `(^|\\.)(${casa})/`, cod] : [norm]);
  return e ? resposta(e, usuarioId) : null;
}

/** Recusa anterior da mesma imagem (ou de uma quase igual), ou null. `impressao` já calculada, ou o caminho da imagem enviada. */
export async function recusaDaImagem(db, { caminho = null, impressao = null }, usuarioId) {
  if (!impressao && caminho) impressao = (await db.query('SELECT impressao FROM impressoes_imagem WHERE caminho = $1', [caminho])).rows[0]?.impressao;
  if (!impressao) return null;
  const { rows } = await db.query(
    `SELECT ${COLUNAS}, i.impressao FROM envios e JOIN impressoes_imagem i ON i.caminho = e.imagem WHERE e.status = 'rejeitado' AND e.tipo = 'imagem' ORDER BY e.decidido_em DESC NULLS LAST, e.id DESC LIMIT 2000`);
  const perto = rows.map((e) => ({ e, d: diferenca(impressao, e.impressao) })).filter((x) => parecida(x.d));
  const mesma = perto.find((x) => igual(x.d)), melhor = mesma || perto.sort((a, b) => a.d.geral - b.d.geral)[0];
  return melhor ? resposta(melhor.e, usuarioId, !mesma) : null;
}

/** Imagens recusadas antes de existir a impressão: lê do armazenamento e completa. Melhor esforço (a que já saiu de lá fica sem). */
export async function completarImpressoes(pool, ler, { limite = 200 } = {}) {
  const { rows } = await pool.query(
    `SELECT DISTINCT e.imagem FROM envios e WHERE e.status = 'rejeitado' AND e.tipo = 'imagem' AND e.imagem IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM impressoes_imagem i WHERE i.caminho = e.imagem) LIMIT $1`, [limite]);
  let n = 0;
  for (const { imagem } of rows) { try { if (await guardarImpressao(pool, imagem, await ler(imagem))) n++; } catch { /* não está mais lá */ } }
  return n;
}
