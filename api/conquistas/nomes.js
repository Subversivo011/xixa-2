// Nome das conquistas acompanhando o acervo: cada conquista leva o nome de um meme (catalogo.js). Se o título desse meme for
// trocado pelo painel (ou MCP), a conquista passa a usar o título novo. Enquanto ninguém troca, vale o apelido do catálogo
// ("Me Dá Ibagens!" para "Datena: Me Dá Imagens!"). Voltou ao título original: volta o apelido.
// "Foi trocado" = o título de hoje é diferente do primeiro título registrado no log ("de" da primeira edição de título).
import { CONQUISTAS } from './catalogo.js';
import { corta } from '../lib/acervo-validacao.js';

const MEMES = [...new Set(CONQUISTAS.map((x) => x.meme))];
const VALIDADE = 30_000;
const guardados = new WeakMap(); // pool -> { em, nomes }

/** Depois de editar um meme: a próxima leitura já traz o nome novo. */
export const esquecerNomes = (pool) => { guardados.delete(pool); };

/** Map: id do meme -> título novo, só dos memes publicados cujo título mudou. */
export async function titulosTrocados(pool) {
  const g = guardados.get(pool);
  if (g && Date.now() - g.em < VALIDADE) return g.nomes;
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (m.id) m.id, m.titulo, l.detalhe #>> '{campos,titulo,de}' AS original
       FROM memes m JOIN log_auditoria l ON l.alvo = 'memes:' || m.id AND l.acao = 'meme.editar'
      WHERE m.id = ANY($1) AND m.status = 'publicado' AND l.detalhe #>> '{campos,titulo,de}' IS NOT NULL
      ORDER BY m.id, l.id`, [MEMES]);
  // o log corta textos longos: compara com o mesmo corte
  const nomes = new Map(rows.filter((r) => corta(r.titulo) !== r.original).map((r) => [r.id, r.titulo]));
  guardados.set(pool, { em: Date.now(), nomes });
  return nomes;
}

/** A conquista do catálogo com o nome de agora. */
export const comNome = (x, trocados) => (trocados.has(x.meme) ? { ...x, nome: trocados.get(x.meme) } : x);
