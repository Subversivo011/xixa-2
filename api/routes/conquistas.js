// Conquistas do próprio usuário. O perfil público traz as de qualquer pessoa (perfil/publico.js).
//  GET   /api/conquistas            verifica (grava as novas) e devolve catálogo, ganhas, progresso, vitrine e não vistas
//  POST  /api/conquistas/vistas     { ids } a animação de "conquista desbloqueada" já tocou
//  PATCH /api/conquistas/destaque   { ids } até 3 na vitrine do perfil ([] = as mais raras)
//  POST  /api/conquistas/evento     { tipo, ref } marca de exploração (meme assistido, verbete lido, ano, perfil, 404, segredo)
import { send, lerJson, limited } from '../lib/http.js';
import { ErroNegocio } from '../economia/servico.js';
import { minhas, marcarVistas, definirDestaque, registrarEvento } from '../conquistas/servico.js';

const A = { autenticada: true };
export const LIMITE_CONSULTAS_10MIN = 120; // o site verifica ao carregar a página e depois das ações
export const LIMITE_EVENTOS_10MIN = 300;   // um por meme aberto, verbete lido, ano visitado...

const ouErro = async (res, fn) => {
  try { return await fn(); } catch (e) {
    if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
    throw e;
  }
};
const corpo = async (req) => { const b = await lerJson(req); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; };

export default function registrar(r) {
  r.get('/api/conquistas', ({ res, pool, usuario }) => ouErro(res, async () => {
    if (limited('cq:' + usuario.id, LIMITE_CONSULTAS_10MIN)) return send(res, 429, { erro: 'Muitas consultas. Aguarde um pouco.' });
    return send(res, 200, await minhas(pool, usuario), { 'Cache-Control': 'no-store' });
  }), A);

  r.post('/api/conquistas/vistas', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    const b = await corpo(req);
    if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await marcarVistas(pool, usuario, b.ids));
  }), A);

  r.patch('/api/conquistas/destaque', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    const b = await corpo(req);
    if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await definirDestaque(pool, usuario, b.ids));
  }), A);

  r.post('/api/conquistas/evento', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    if (limited('cqev:' + usuario.id, LIMITE_EVENTOS_10MIN)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await corpo(req);
    if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await registrarEvento(pool, usuario, b.tipo, b.ref));
  }), A);
}
