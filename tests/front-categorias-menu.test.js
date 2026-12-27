// Menu Categorias: abre as opções em qualquer página (não só no início), igual ao da página inicial, no computador e no celular.
// Roda com arquivo explícito: node --test tests/front-categorias-menu.test.js
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const opts = { skip: chromium ? false : "playwright não instalado" };
const PAGINAS = ["/linha-do-tempo.html", "/memepedia.html", "/meme/havaianas-de-pau", "/tweets", "/perfil.html", "/trocas.html", "/sobre.html", "/privacidade.html", "/termos.html", "/desenvolvedores.html", "/enviar-arte.html", "/404.html"];
const MENU = { videos: 900, imagens: 80, ala: 70, tweets: 169, itens: [{ nome: "Games", total: 21 }, { nome: "Vídeos", total: 5 }, { nome: "TV", total: 422 }, { nome: "Música", total: 275 }, { nome: "LGBTQIAPN+", total: 75 }, { nome: "Nova <b>", total: 2 }] };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p === "/") p = "/index.html"; if (p === "/tweets") p = "/tweets.html"; if (/^\/meme\//.test(p)) p = "/meme.html";
    const arq = path.join(RAIZ, p); if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
async function abrir(url, { largura = 1280, ala = false, cai = false, logado = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block" }), pedidos = [];
  await ctx.addInitScript((a) => { try { localStorage.setItem("ns_convidado", "1"); if (a) sessionStorage.setItem("ns_ala", "lgbt"); } catch (e) { /* */ } }, ala);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => { const u = new URL(r.request().url()); if (u.pathname === "/api/categorias/menu") { pedidos.push(u.search); if (!cai) return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(MENU) }); }
    if (logado && u.pathname === "/api/eu") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true, avatar_gato: { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 } }, patente: { id: "banda_larga", nome: "Banda larga", cor: "#888" }, moedas: 1, xp: 200, csrf: "t" }) });
    return r.fulfill({ status: u.pathname === "/api/eu" ? 401 : 404, contentType: "application/json", body: "{}" }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url); await page.waitForSelector(".hd .sub .dd", { state: "attached" }); return { ctx, page, erros, pedidos };
}
const abreMenu = async (page) => { const m = page.locator(".hd .menu-btn, .hd [aria-controls][aria-label*='enu']").first(); if (!(await page.locator(".hd .sub .dd").isVisible())) await m.click(); await page.click(".hd .sub .dd"); };
const itens = (page) => page.$$eval("#pop button", (l) => l.map((b) => b.textContent.trim()));

for (const largura of [1280, 390]) test(`Categorias abre as opções em todas as páginas (${largura}px), com os números, e não sai da página`, opts, async () => {
  for (const url of PAGINAS) { const { ctx, page, erros } = await abrir(url, { largura, logado: /trocas|perfil/.test(url) }); const antes = page.url(); await abreMenu(page);
    await page.waitForFunction(() => /422/.test((document.getElementById("pop") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => assert.fail(url + ": o menu não abriu"));
    assert.deepStrictEqual(await itens(page), ["Todos memes", "Vídeos900", "Imagens80", "LGBTQIAPN+70", "Tweets169", "TV422", "Música275", "Games21", "Nova <b>2"], url); assert.strictEqual(page.url(), antes, url);
    const r = await page.$eval("#pop", (e) => { const c = e.getBoundingClientRect(); return { l: c.left, r: c.right, w: innerWidth, vaza: document.documentElement.scrollWidth > innerWidth }; }); assert.ok(r.l >= 0 && r.r <= r.w && !r.vaza, url + JSON.stringify(r));
    await page.click(".hd .sub .dd"); assert.strictEqual(await page.locator("#pop").count(), 0, url + ": clicar de novo fecha"); assert.deepStrictEqual(erros, [], url); await ctx.close(); }
});

test("escolher leva à categoria, ao formato, aos tweets e à ala; sem servidor as opções aparecem do mesmo jeito", opts, async () => {
  for (const [t, u] of [["Música", /\/\?categoria=musica$/], ["Vídeos", /\/\?ver=todos&formato=video$/], ["Todos memes", /\/\?ver=todos$/], ["Tweets", /\/tweets$/], ["LGBTQIAPN+", /ala=lgbt$/]]) {
    const { ctx, page } = await abrir("/meme/havaianas-de-pau"); await abreMenu(page); await page.waitForFunction(() => /422/.test(document.getElementById("pop").textContent)); await Promise.all([page.waitForURL(u), page.locator("#pop button", { hasText: t }).first().click()]);
    if (t === "Música") { await page.waitForSelector("#listaTopo h1"); assert.strictEqual(await page.textContent("#listaTopo h1"), "Música"); } await ctx.close(); }
  const { ctx, page, erros } = await abrir("/sobre.html", { cai: true }); await abreMenu(page); await page.waitForTimeout(200); const l = await itens(page); assert.ok(["Todos memes", "Tweets", "TV", "Música", "Games"].every((x) => l.includes(x)), l.join()); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("na ala: pede os números da ala, sem Tweets nem a própria ala, e a categoria abre filtrada no início", opts, async () => {
  const { ctx, page, erros, pedidos } = await abrir("/memepedia.html", { ala: true }); await abreMenu(page); await page.waitForFunction(() => /422/.test(document.getElementById("pop").textContent)); assert.deepStrictEqual(pedidos, ["?ala=1"]);
  assert.ok(!(await itens(page)).some((x) => /^(Tweets|LGBTQIAPN)/.test(x))); await Promise.all([page.waitForURL(/categoria=musica/), page.locator("#pop button", { hasText: "Música" }).click()]);
  await page.waitForFunction(() => typeof pickCat === "function"); await page.evaluate(() => document.dispatchEvent(new CustomEvent("ns:acervo"))); assert.strictEqual(await page.evaluate(() => cat), "Música"); assert.deepStrictEqual(erros, []); await ctx.close();
});
