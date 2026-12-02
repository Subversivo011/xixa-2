// Teste da proposta "Temas" (docs/propostas/temas/README.md): quantos memes do acervo atual ganhariam tema só com
// palavras-chave. Não muda nada: lê o data.js, conta e imprime. Rodar da raiz do repositório:
//   node docs/propostas/temas/testar-palavras.mjs            → resumo por família
//   node docs/propostas/temas/testar-palavras.mjs Cachorro   → lista os memes de um tema (para conferir erros)
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = {};
vm.runInNewContext(readFileSync("data.js", "utf8").replace(/\bconst\s+MEMES\b/, "this.MEMES"), ctx);
const MEMES = ctx.MEMES;

// família → tema → palavras (sem acento, minúsculas; o espaço no fim exige palavra inteira)
const TEMAS = {
  Animais: { Cachorro: ["cachorro", "cao", "caes", "cachorrinho", "vira-lata", "caramelo", "dog"], Gato: ["gato", "gatinho"], Galinhas: ["pintinho", "galinha", "galo ", "frango"], Bode: ["bode", "cabrito"] },
  Esportes: { Futebol: ["futebol", "gol", "atacante", "jogador", "selecao", "zagueiro"], "Copa do Mundo": ["copa do mundo", "copa da", "copa de", "copa no"], Narração: ["narra", "narrador", "galvao"] },
  TV: { BBB: ["bbb", "big brother"], Auditório: ["auditorio", "silvio santos", "faustao", "gugu", "domingo legal", "programa do"], Telejornal: ["jornal", "reporter", "reportagem", "ao vivo", "entrevista"], Novela: ["novela"], Humorístico: ["humoristico", "pegadinha", "panico", "zorra"] },
  Música: { Funk: ["funk", "mc "], "Axé e Pagode": ["axe", "pagode", "tchan"], Paródia: ["parodia"], "Clipe trash": ["clipe"] },
  Política: { Eleição: ["eleitoral", "candidato", "eleicao", "debate"], Presidentes: ["presidente", "dilma", "lula", "bolsonaro"], Manifestação: ["manifesta", "protesto"] },
  Comida: { "Comida e bebida": ["pao ", "cafe", "comida", "cozinha", "receita", "sanduiche", "salsicha", "macarrao", "chef", "cerveja", "pizza"] },
  Situações: { Briga: ["briga", "barraco", "discussao", "xinga", "bronca"], Tombo: ["caiu", "queda", "tombo", "escorreg"], Criança: ["crianca", "menino", "menina", "garoto", "bebe"], Idosos: ["idoso", "vovo", "senhora"], Polícia: ["policia", "policial", "sargento", "delegacia"], Escola: ["escola", "professor", "aluno"] },
  Internet: { Orkut: ["orkut"], WhatsApp: ["whatsapp", "zap", "audio"], Dublagem: ["dublagem", "dublado"], Bordão: ["bordao", "frase"] },
};

const dobra = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// começo de palavra obrigatório ("cao" não pega "narração"); com espaço no fim, a palavra tem que terminar ali
const regra = (p) => new RegExp("(^|[^a-z0-9])" + esc(p.trim()) + (p.endsWith(" ") ? "($|[^a-z0-9])" : ""));
const REGRAS = Object.fromEntries(Object.values(TEMAS).flatMap((f) => Object.entries(f)).map(([t, ps]) => [t, ps.map(regra)]));
const temas = (m) => { const s = dobra(`${m.t} · ${m.d}`); return Object.keys(REGRAS).filter((t) => REGRAS[t].some((r) => r.test(s))); };

const pedido = process.argv[2];
if (pedido) {
  const L = MEMES.filter((m) => temas(m).includes(pedido));
  console.log(`${pedido}: ${L.length} memes (confira à mão: palavra-chave também erra)\n`);
  for (const m of L) console.log(`- ${m.t} (${m.y})`);
} else {
  for (const [fam, ts] of Object.entries(TEMAS)) console.log(`${fam}: ${Object.keys(ts).map((t) => `${t} ${MEMES.filter((m) => temas(m).includes(t)).length}`).join(" · ")}`);
  const com = MEMES.filter((m) => temas(m).length).length;
  console.log(`\nMemes com pelo menos 1 tema: ${com} de ${MEMES.length} (${Math.round((com / MEMES.length) * 100)}%)`);
}
