// Conquistas no perfil: tocar num emblema (vitrine ou lista) abre o detalhe ampliado; página Sobre o projeto e o link no rodapé.
// Roda com arquivo explícito: node --test tests/front-conquistas-sobre.test.js
// Precisa do Playwright (npm i playwright; npx playwright install chromium). Sem ele os testes são pulados.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) {
  if (!m) continue;
  try { ({ chromium } = require(m)); break; } catch { /* tenta o próximo */ }
}

const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});

const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const IT = [["primeiro-pacote", "Para a Nossa Alegria", "comum", 1], ["mitica", "Olha Ela!", "lendaria", 1], ["colecoes-todas", "A Vida Presta!", "mitica", 1], ["memes-100", "Taca-le Pau Nesse Carrinho!", "rara", 0]]
  .map(([id, nome, raridade, g]) => ({ id, nome, desc: "Descrição de " + nome, emoji: "⭐", raridade, grupo: "album", meme: "x", secreta: false, ganha_em: g ? "2026-12-10T10:00:00Z" : null, pct: 12.5, progresso: g ? null : { atual: 37, meta: 100 } }));
const CQ = { itens: IT, total: IT.length, ganhas: 3, destaque: ["colecoes-todas", "mitica", "primeiro-pacote"], destaque_escolhido: true, nao_vistas: [] };
async function perfil(vp) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: vp.width < 700, isMobile: vp.width < 700 });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).toLowerCase(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 2, apelido: "Bia", avatar_gato: GATO, cadastro_completo: true }, patente: PAT, moedas: 10, xp: 200, csrf: "t" });
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout: "orkut", membro_desde: "2026-11-01T12:00:00Z", eh_meu: false }, patente: { id: PAT.id, nome: PAT.nome, cor: PAT.cor }, xp: 200, carta_favorita: null, recados: 0, conquistas: CQ, album: { total: 120, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 2, apelido: "Bia" }, moedas: 10, xp: 200, pacotes: [] });
    return j(404, {});
  });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/perfil.html?u=Ana");
  await page.waitForSelector(".cq-vit button.cq-vit-i");
  return { ctx, page, erros };
}

for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) test(`perfil ${vp.width}px: tocar na conquista da vitrine abre o detalhe ampliado no meio da tela; Esc fecha e devolve o foco`, opts, async () => {
  const { ctx, page, erros } = await perfil(vp);
  const bt = page.locator(".cq-vit button.cq-vit-i").first();
  await bt.click();
  await page.waitForSelector("dialog.cq-zoom[open]");
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => { const d = document.querySelector("dialog.cq-zoom .cq-zoom-in").getBoundingClientRect(), e = document.querySelector("dialog.cq-zoom .cq-zoom-e svg").getBoundingClientRect();
    return { t: document.getElementById("cqZT").textContent, centro: Math.abs((d.left + d.right) / 2 - innerWidth / 2), dentro: d.left >= 0 && d.right <= innerWidth && d.top >= 0 && d.bottom <= innerHeight + 1, emblema: e.width, lista: !!document.querySelector("dialog.cq-dlg[open]") }; });
  assert.strictEqual(r.t, "A Vida Presta!");
  assert.ok(r.centro < 3 && r.dentro, "no meio da tela e inteiro: " + JSON.stringify(r));
  assert.ok(r.emblema >= 150, "emblema grande: " + r.emblema);
  assert.ok(!r.lista, "tocar no emblema não abre a lista toda");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.cq-zoom[open]"));
  assert.ok(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("cq-vit-i")), "foco volta ao emblema");
  // o resto da vitrine continua abrindo a lista completa
  await page.click(".cq-vit-topo");
  await page.waitForSelector("dialog.cq-dlg[open]");
  // e, na lista, o emblema de um cartão também amplia (por cima da lista)
  await page.click("dialog.cq-dlg .cq-card-e >> nth=0");
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.ok(await page.evaluate(() => !!document.querySelector("dialog.cq-dlg[open]")), "a lista continua aberta embaixo");
  await page.click("dialog.cq-zoom [data-x]");
  await page.waitForFunction(() => !document.querySelector("dialog.cq-zoom[open]"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("conquista bloqueada no detalhe mostra o progresso", opts, async () => {
  const { ctx, page } = await perfil({ width: 1280, height: 900 });
  await page.evaluate(() => Conquistas.detalhe(P.conquistas.itens.find((x) => x.id === "memes-100"), null));
  await page.waitForSelector("dialog.cq-zoom[open] .cq-zoom-pg");
  assert.match(await page.textContent("dialog.cq-zoom"), /37 de 100/);
  assert.match(await page.textContent("dialog.cq-zoom"), /Ainda bloqueada/);
  await ctx.close();
});

for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) for (const tema of ["light", "dark"]) test(`Sobre o projeto (${vp.width}px, ${tema}): ideia do Cid, o que tem no museu e a história do verbete; link "Sobre" no rodapé`, opts, async () => {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, body: "" }));
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } }, tema);
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/index.html");
  const link = page.locator("footer a[href='sobre.html'], .nsft2 a[href='sobre.html']").first();
  assert.strictEqual((await link.textContent()).trim(), "Sobre");
  await link.click();
  await page.waitForSelector("#sbHist .sob-cap");
  const r = await page.evaluate(() => ({ h1: document.querySelector("h1").textContent, ideia: document.querySelector(".sob-ideia").textContent, caps: [...document.querySelectorAll(".sob-cap h3")].map((h) => h.textContent), cards: document.querySelectorAll(".sob-feat a").length, sw: document.documentElement.scrollWidth <= innerWidth }));
  assert.match(r.h1, /museu da internet brasileira/i);
  assert.match(r.ideia, /fãs do Cid/); assert.match(r.ideia, /Twitch/); assert.match(r.ideia, /museu da internet brasileira/);
  assert.deepStrictEqual(r.caps, ["Como tudo começou", "Por que marcou a internet", "E hoje?", "Curiosidades"]);
  assert.strictEqual(r.cards, 4);
  assert.ok(r.sw, "sem rolagem para o lado");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});
