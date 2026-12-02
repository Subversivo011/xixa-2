// Minuto de início dos vídeos (…?t=1m30s): links aprovados com minuto, o player abre no minuto e o formulário de
// link manda o minuto do link colado. Roda com: node --test tests/front-minutagem.test.js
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


async function abrir(aprovados, posts = []) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => {
    const p = new URL(r.request().url()).pathname;
    if (p === "/api/links/aprovados") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(aprovados) });
    if (r.request().method() === "POST") posts.push([p, r.request().postDataJSON()]);
    return r.fulfill({ status: 401, contentType: "application/json", body: "{}" });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => typeof LINKS_OK !== "undefined");
  return { ctx, page };
}

test("link aprovado com minuto: o meme abre no minuto; sem minuto, mantém o início que o meme já tinha", opts, async () => {
  const { ctx, page } = await abrir({ "o-pintinho-piu": { yt: "CCCCCCCCCCC", inicio: 42 }, "havaianas-de-pau": "DDDDDDDDDDD" });
  await page.waitForFunction(() => MEMES.find((m) => m.id === "o-pintinho-piu").yt === "CCCCCCCCCCC");
  const r = await page.evaluate(() => { const a = MEMES.find((m) => m.id === "o-pintinho-piu"), b = MEMES.find((m) => m.id === "havaianas-de-pau"); return { a: [a.yt, a.ini], b: [b.yt, b.ini || 0], link: ytLink(a) }; });
  assert.deepStrictEqual(r.a, ["CCCCCCCCCCC", 42]);
  assert.deepStrictEqual(r.b, ["DDDDDDDDDDD", 0]);
  assert.match(r.link, /[?&]t=42s$/);
  // mesmo vídeo, link sem minuto: o início do painel continua
  const k = await page.evaluate(() => { const m = { id: "x", yt: "EEEEEEEEEEE", ini: 30 }; trocarYt(m, "EEEEEEEEEEE", 0); const keep = m.ini; trocarYt(m, "FFFFFFFFFFF", 0); return [keep, m.ini]; });
  assert.deepStrictEqual(k, [30, undefined]);
  // o player começa no minuto
  await page.evaluate(() => openM("o-pintinho-piu"));
  await page.waitForSelector(".vp [data-a=play]");
  await page.click(".vp .vp-big");
  const src = await page.waitForFunction(() => { const f = document.querySelector(".vp iframe"); return f && f.src; }).then((h) => h.jsonValue());
  assert.match(src, /embed\/CCCCCCCCCCC\?.*[?&]start=42(&|$)/);
  await ctx.close();
});

test("formulário de link: lê o minuto de todos os jeitos de link", opts, async () => {
  const { ctx, page } = await abrir({});
  const r = await page.evaluate(() => [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s", "https://youtu.be/dQw4w9WgXcQ?t=90", "youtu.be/dQw4w9WgXcQ?t=90s",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ#t=2m", "https://www.youtube.com/embed/dQw4w9WgXcQ?start=45", "https://youtu.be/dQw4w9WgXcQ?t=1h2m3s",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?t=abc"].map(inicioDoLink));
  assert.deepStrictEqual(r, [90, 90, 90, 120, 45, 3723, 0, 0]);
  await ctx.close();
});
