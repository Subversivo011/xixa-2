// Medalhas (conquistas) do próprio usuário. O perfil público traz as de qualquer pessoa (perfil/publico.js).
//  GET  /api/medalhas            verifica (grava as novas) e devolve catálogo, ganhas, vitrine e as ainda não vistas
//  POST /api/medalhas/vistas     { ids } a animação de "nova medalha" já tocou
//  PATCH /api/medalhas/destaque   { ids } até 3 medalhas na vitrine do perfil ([] = as mais recentes)
import { send, lerJson, limited } from '../lib/http.js';
import { ErroNegocio } from '../economia/servico.js';
import { minhas, marcarVistas, definirDestaque } from '../medalhas/servico.js';

const A = { autenticada: true };
export const LIMITE_MEDALHAS_10MIN = 120; // o site verifica ao carregar a página e depois de pacote/troca

const ouErro = async (res, fn) => {
  try { return await fn(); } catch (e) {
    if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
    throw e;
  }
};
const corpo = async (req) => { const b = await lerJson(req); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; };

export default function registrar(r) {
  r.get('/api/medalhas', ({ res, pool, usuario }) => ouErro(res, async () => {
    if (limited('med:' + usuario.id, LIMITE_MEDALHAS_10MIN)) return send(res, 429, { erro: 'Muitas consultas. Aguarde um pouco.' });
    return send(res, 200, await minhas(pool, usuario), { 'Cache-Control': 'no-store' });
  }), A);

  r.post('/api/medalhas/vistas', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    const b = await corpo(req);
    if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await marcarVistas(pool, usuario, b.ids));
  }), A);

  r.patch('/api/medalhas/destaque', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    const b = await corpo(req);
    if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await definirDestaque(pool, usuario, b.ids));
  }), A);
}
