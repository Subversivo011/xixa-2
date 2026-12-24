// Vídeo que parou de tocar: decide quando o caso é sério o bastante e avisa os administradores no sino.
import { notificar } from './notificacoes.js';

export const MOTIVO_REDE = {
  arquivo: 'o arquivo do vídeo não abre mais', player: 'a rede recusou o vídeo',
  nao_abriu: 'não carregou', visitante: 'um visitante avisou que não abre'
};
const REDES = [['x', /(^|\.)(x|twitter)\.com$/i], ['instagram', /(^|\.)instagram\.com$/i], ['tiktok', /(^|\.)tiktok\.com$/i], ['facebook', /(^|\.)(facebook\.com|fb\.watch)$/i]];
export function redeDoLink(url) {
  try { const h = new URL(url).hostname; return (REDES.find(([, re]) => re.test(h)) || ['outra'])[0]; } catch { return 'outra'; }
}

// a mesma pessoa avisando do mesmo meme conta uma vez por dia. Só na memória: nada sobre quem avisou vai para o banco
const vistos = new Map(), DIA = 864e5;
export function avisoRepetido(ip, memeId, agora = Date.now()) {
  if (vistos.size > 20000) for (const [k, t] of vistos) if (agora - t > DIA) vistos.delete(k);
  if (vistos.size > 40000) vistos.clear();
  const k = ip + '|' + memeId, t = vistos.get(k);
  if (t && agora - t < DIA) return true;
  vistos.set(k, agora);
  return false;
}

const DIA_SP = "AT TIME ZONE 'America/Sao_Paulo')::date", HOJE_SP = `(now() ${DIA_SP}`;
// YouTube diz o motivo: conta na hora (o 5 é problema do navegador de quem viu: precisa se repetir). Nas redes, 2 pessoas.
const SERIO_YT = "(v.codigo <> 5 OR v.vezes >= 3)", SERIO_REDE = 'v.ok_em IS NULL AND v.vezes >= 2';

/**
 * Marca os casos novos e atualiza o sino: UMA notificação por dia para cada admin, com o número do dia ("3 vídeos caíram hoje").
 * Se outro cair depois, a mesma notificação sobe de número e volta a ficar não lida. Nunca derruba o aviso do player.
 */
export async function conferirSino(pool) {
  let cli;
  try {
    cli = await pool.connect();
    await cli.query('BEGIN');
    await cli.query("SELECT pg_advisory_xact_lock(hashtext('videos-caidos'))"); // dois avisos juntos não duplicam a notificação
    const a = await cli.query(`UPDATE videos_bloqueados v SET avisado_em = now() WHERE v.avisado_em IS NULL AND ${SERIO_YT}`);
    const b = await cli.query(`UPDATE videos_rede_avisos v SET avisado_em = now() WHERE v.avisado_em IS NULL AND ${SERIO_REDE}`);
    if (!a.rowCount && !b.rowCount) { await cli.query('COMMIT'); return false; }
    // só os que continuam caídos: link já trocado ou meme fora do ar não conta
    const { rows } = await cli.query(
      `SELECT m.titulo FROM videos_bloqueados v JOIN memes m ON m.id = v.meme_id AND m.youtube_id = v.youtube_id WHERE m.status = 'publicado' AND (v.avisado_em ${DIA_SP} = ${HOJE_SP}
       UNION ALL
       SELECT m.titulo FROM videos_rede_avisos v JOIN memes m ON m.id = v.meme_id AND m.video_url = v.video_url WHERE m.status = 'publicado' AND m.youtube_id IS NULL AND v.ok_em IS NULL AND (v.avisado_em ${DIA_SP} = ${HOJE_SP}`);
    if (rows.length) {
      const texto = rows.length === 1 ? `1 vídeo caiu hoje: “${rows[0].titulo.slice(0, 80)}”. Veja e troque o link.` : `${rows.length} vídeos caíram hoje. Veja a lista e troque os links.`;
      const { rows: adm } = await cli.query("SELECT id FROM usuarios WHERE papel = 'admin' AND NOT banido AND removida_em IS NULL");
      for (const { id } of adm) {
        const { rowCount } = await cli.query(
          `UPDATE notificacoes SET texto = $2, lida_em = NULL, criada_em = now() WHERE usuario_id = $1 AND tipo = 'video_caido' AND (criada_em ${DIA_SP} = ${HOJE_SP}`, [id, texto]);
        if (!rowCount) await notificar(cli, id, 'video_caido', texto, '/seppzone/#videos-caidos');
      }
    }
    await cli.query('COMMIT');
    return true;
  } catch (e) {
    if (cli) await cli.query('ROLLBACK').catch(() => {});
    console.error('videos-caidos:', e.message);
    return false;
  } finally { if (cli) cli.release(); }
}
