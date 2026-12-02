// Teste da proposta "Temas" (docs/propostas/temas/README.md): quantos memes do acervo atual ganhariam tema só com
// palavras-chave. Não muda nada: lê o data.js, conta e imprime. Rodar da raiz do repositório:
//   node docs/propostas/temas/testar-palavras.mjs            → resumo por família
//   node docs/propostas/temas/testar-palavras.mjs Cachorro   → lista os memes de um tema (para conferir erros)
//   node docs/propostas/temas/testar-palavras.mjs --amostra 60 > amostra.csv
//        → sorteia 60 sugestões (meme, tema, palavra que casou) com a coluna "certo" em branco para uma pessoa marcar s/n
//   node docs/propostas/temas/testar-palavras.mjs --medir amostra.csv
//        → lê a amostra marcada e mostra a PRECISÃO (quantas sugestões estavam certas), no geral e por tema
// A cobertura (quantos memes ganham tema) não diz se a sugestão acerta: a precisão só sai da amostra revisada.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = {};
vm.runInNewContext(readFileSync("data.js", "utf8").replace(/\bconst\s+MEMES\b/, "this.MEMES"), ctx);
const MEMES = ctx.MEMES;

// família → tema → palavras (sem acento, minúsculas; o espaço no fim exige palavra inteira)
const TEMAS = {
  Animais: { Cachorro: ["cachorro", "cao", "caes", "cachorrinho", "vira-lata", "caramelo", "dog"], Gato: ["gato", "gatinho"], Galinhas: ["pintinho", "galinha", "galo ", "frango"], Bode: ["bode", "cabrito"] },
  Esportes: { Futebol: ["futebol", "gol", "atacante", "jogador", "selecao", "zagueiro"], "Copa do Mundo": ["copa do mundo", "copa da", "copa de", "copa no"], Narração: ["narra", "narrador", "galvao"] },
  Programas: { BBB: ["bbb", "big brother"], Auditório: ["auditorio", "silvio santos", "faustao", "gugu", "domingo legal", "programa do"], Telejornal: ["jornal", "reporter", "reportagem", "ao vivo", "entrevista"], Novela: ["novela"], Humorístico: ["humoristico", "pegadinha", "panico", "zorra"] },
  Ritmos: { Funk: ["funk", "mc "], "Axé e Pagode": ["axe", "pagode", "tchan"], Paródia: ["parodia"], "Clipe trash": ["clipe"] },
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
// palavra que fez o tema casar (vai escrita como "motivo" na sugestão)
const motivo = (m, t) => { const s = dobra(`${m.t} · ${m.d}`); const i = REGRAS[t].findIndex((r) => r.test(s)); return i < 0 ? "" : Object.values(TEMAS).flatMap((f) => Object.entries(f)).find(([n]) => n === t)[1][i].trim(); };
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

const pedido = process.argv[2];
if (pedido === "--amostra") {
  // sorteio com semente fixa: a mesma amostra sai de novo para outra pessoa conferir
  let semente = 42; const rnd = () => ((semente = (semente * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const todas = MEMES.flatMap((m) => temas(m).map((t) => [m, t]));
  const n = Math.min(+process.argv[3] || 60, todas.length);
  const amostra = todas.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
  console.log("id,titulo,tema,motivo,certo");
  for (const [m, t] of amostra) console.log([m.id, m.t, t, motivo(m, t), ""].map(csv).join(","));
} else if (pedido === "--medir") {
  const linhas = readFileSync(process.argv[3], "utf8").trim().split(/\r?\n/).slice(1).map((l) => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"')));
  const marcadas = linhas.filter((c) => /^[sn]/i.test(c[4] || ""));
  const por = {};
  for (const c of marcadas) { const t = c[2]; por[t] ??= [0, 0]; por[t][1]++; if (/^s/i.test(c[4])) por[t][0]++; }
  const ok = marcadas.filter((c) => /^s/i.test(c[4])).length;
  console.log(`Precisão geral: ${ok} de ${marcadas.length} sugestões certas (${Math.round((ok / Math.max(1, marcadas.length)) * 100)}%)\n`);
  for (const [t, [a, b]] of Object.entries(por).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])) console.log(`${t}: ${a}/${b}`);
} else if (pedido) {
  const L = MEMES.filter((m) => temas(m).includes(pedido));
  console.log(`${pedido}: ${L.length} memes (confira à mão: palavra-chave também erra)\n`);
  for (const m of L) console.log(`- ${m.t} (${m.y})`);
} else {
  for (const [fam, ts] of Object.entries(TEMAS)) console.log(`${fam}: ${Object.keys(ts).map((t) => `${t} ${MEMES.filter((m) => temas(m).includes(t)).length}`).join(" · ")}`);
  const com = MEMES.filter((m) => temas(m).length).length;
  console.log(`\nMemes com pelo menos 1 tema: ${com} de ${MEMES.length} (${Math.round((com / MEMES.length) * 100)}%)`);
}
