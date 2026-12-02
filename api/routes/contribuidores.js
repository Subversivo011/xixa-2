// O formulário público "Quero contribuir" foi desativado. A tabela `contribuidores` e os cadastros antigos continuam
// (leitura, CSV e exclusão pelo painel admin em routes/admin.js). Aqui só sobra a resposta 410 para quem ainda chama a rota.
import { send } from '../lib/http.js';

const GONE = { error: 'O cadastro de contribuidores foi encerrado.' };

export default function registrar(r) {
  r.get('/api/contribuidores/meta', async ({ res }) => send(res, 410, GONE));
  r.post('/api/contribuidores', async ({ res }) => send(res, 410, GONE));
}
