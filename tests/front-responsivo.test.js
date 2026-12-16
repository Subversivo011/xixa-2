// Responsividade: nenhuma página passa da largura da tela (320 a 1920px), alvos de toque de 44px no tablet,
// álbum no tablet com o arranjo do celular e a paginação do álbum cabendo em 320px.
// Roda com arquivo explícito: node --test tests/front-responsivo.test.js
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


async function nova(vp, { toque = false } = {}) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: toque, isMobile: vp.width < 700 });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname, j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Teste", cadastro_completo: true }, moedas: 9999, xp: 200, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Teste" }, moedas: 9999, xp: 200, pacotes_abertos: 1, pacotes: [{ tipo: "classico", nome: "Pacote Clássico", quantidade: 2 }] });
    if (p === "/api/album") return j(200, { colecoes: [{ id: "orkut", cartas: [{ id: "orkut-1", quantidade: 1 }] }] });
    return j(404, {});
  });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  return { ctx, page, erros };
}

const PAGINAS = ["index.html", "linha-do-tempo.html", "memepedia.html", "album.html", "trocas.html", "perfil.html", "conquistas.html", "entrar.html", "enviar-arte.html", "termos.html", "privacidade.html", "404.html"];
for (const width of [320, 360, 768, 1024, 1366, 1920]) test(`${width}px: nenhuma página passa da largura da tela`, opts, async () => {
  const { ctx, page, erros } = await nova({ width, height: 900 }, { toque: width < 1025 });
  for (const pg of PAGINAS) {
    await page.goto(base + "/" + pg);
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    assert.ok(r.sw <= r.cw + 1, `${pg} em ${width}px: ${r.sw} > ${r.cw}`);
  }
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("tablet (toque): filtros, setas e abas da linha do tempo e da home com 44px", opts, async () => {
  const { ctx, page } = await nova({ width: 820, height: 1000 }, { toque: true });
  await page.goto(base + "/linha-do-tempo.html#2012");
  await page.waitForSelector(".lt-chips button");
  const lt = await page.$$eval(".lt-chips button, .rl-arr, #imvBtn", (l) => l.filter((e) => e.offsetParent).map((e) => [e.textContent.trim().slice(0, 12) || e.getAttribute("aria-label"), Math.round(e.getBoundingClientRect().height), Math.round(e.getBoundingClientRect().width)]));
  for (const [n, h, w] of lt) assert.ok(h >= 44 && w >= 44, `linha do tempo: ${n} ${w}x${h}`);
  await page.goto(base + "/index.html");
  await page.waitForSelector(".rkh-tabs button");
  const home = await page.$$eval(".rkh-tabs button, .sec-title a, #imvBtn", (l) => l.filter((e) => e.offsetParent).map((e) => [e.textContent.trim().slice(0, 12), Math.round(e.getBoundingClientRect().height)]));
  for (const [n, h] of home) assert.ok(h >= 44, `home: ${n} ${h}px`);
  await ctx.close();
});

for (const width of [768, 1024]) test(`álbum no tablet (${width}px): coleções em faixa, página na largura toda e detalhe embaixo`, opts, async () => {
  const { ctx, page, erros } = await nova({ width, height: 1000 }, { toque: true });
  await page.goto(base + "/album.html");
  await page.waitForSelector("#cards .slot");
  const r = await page.evaluate(() => { const al = document.querySelector(".layout>.album").getBoundingClientRect(), det = document.getElementById("det").getBoundingClientRect(), cols = document.getElementById("cols");
    const vaga = document.querySelector("#cards .vaga").getBoundingClientRect();
    return { faixa: getComputedStyle(cols).display === "flex" && getComputedStyle(cols).overflowX === "auto", largura: al.width / document.documentElement.clientWidth, detAbaixo: det.top >= al.bottom - 1, vaga: vaga.width }; });
  assert.ok(r.faixa, "coleções numa faixa que rola de lado");
  assert.ok(r.largura > 0.9, "página do álbum na largura toda: " + r.largura.toFixed(2));
  assert.ok(r.detAbaixo, "detalhe da carta embaixo da página");
  assert.ok(r.vaga <= 192, "vaga sem crescer demais: " + r.vaga);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("álbum em 320px: paginação numa linha só, alvos de 44px sem encostar; Expandir álbum dentro da página", opts, async () => {
  const { ctx, page } = await nova({ width: 320, height: 800 }, { toque: true });
  await page.goto(base + "/album.html");
  await page.waitForSelector("#pager button");
  const r = await page.evaluate(() => { const bs = [...document.querySelectorAll("#pager button")].map((b) => b.getBoundingClientRect()), pg = document.getElementById("pagina").getBoundingClientRect();
    const enc = bs.some((a, i) => bs.some((b, j) => i !== j && a.left < b.right - 1 && b.left < a.right - 1));
    const ex = [document.getElementById("btExp"), document.getElementById("btExpI")].map((e) => e && e.getBoundingClientRect());
    return { linhas: new Set(bs.map((b) => Math.round(b.top))).size, menor: Math.min(...bs.map((b) => Math.min(b.width, b.height))), enc, dentro: ex.every((q) => !q || (q.left >= pg.left - 1 && q.right <= pg.right + 1)) }; });
  assert.strictEqual(r.linhas, 1, "uma linha");
  assert.ok(r.menor >= 44, "alvos de 44px: " + r.menor);
  assert.ok(!r.enc, "botões não se encostam");
  assert.ok(r.dentro, "Expandir álbum e o i dentro da página");
  await ctx.close();
});
