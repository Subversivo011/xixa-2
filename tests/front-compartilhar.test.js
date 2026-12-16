// Imagem para o Discord (compartilhar.js): abre do detalhe da conquista e do álbum, desenha os 3 layouts e os 4 fundos, baixa o PNG.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });



const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const IT = [{ id: "konami", nome: "PlayStation!", desc: "Digitou o código secreto.", raridade: "epica", grupo: "secretas", meme: null, secreta: false, ganha_em: "2026-12-10T10:00:00Z", pct: 12.5, progresso: null },
  { id: "troca-1", nome: "Quer Pagar Quanto?", desc: "Fez a primeira troca.", raridade: "comum", grupo: "trocas", meme: null, secreta: false, ganha_em: null, pct: 3, progresso: { atual: 0, meta: 1 } }];

async function abrirPerfil() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).toLowerCase(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, patente: PAT, moedas: 10, xp: 200, csrf: "t" });
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout: "orkut", membro_desde: "2026-11-01T12:00:00Z", eh_meu: true }, patente: { id: PAT.id, nome: PAT.nome, cor: PAT.cor }, xp: 200, carta_favorita: null, meme_favorito: null, recados: 0, conquistas: { itens: IT, total: 64, ganhas: 1, destaque: ["konami"] }, album: { total: 120, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 10, xp: 200, pacotes: [] });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.removeItem("ns_share_pref"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/perfil.html?u=Ana");
  await page.waitForSelector(".cq-vit-i");
  return { ctx, page, erros };
}

test("conquista: o detalhe tem \"Imagem para o Discord\" (só ganha), o diálogo desenha cada layout no tamanho certo e baixa o PNG", opts, async () => {
  const { ctx, page, erros } = await abrirPerfil();
  await page.click(".cq-vit-i");
  await page.waitForSelector("dialog.cq-zoom [data-shr]");
  await page.click("dialog.cq-zoom [data-shr]");
  await page.waitForSelector("dialog.shr-dlg[open]");
  const tam = async () => { await page.waitForTimeout(400); return page.$eval(".shr-cv", (c) => [c.width, c.height]); };
  assert.deepStrictEqual(await tam(), [1200, 630], "cartão");
  // o desenho não é um retângulo vazio: tem várias cores
  const cores = await page.$eval(".shr-cv", (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 997) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return s.size; });
  assert.ok(cores > 40, "arte com conteúdo: " + cores + " cores");
  await page.click(".shr-chip:has-text('Quadrado')"); assert.deepStrictEqual(await tam(), [1080, 1080], "quadrado");
  await page.click(".shr-chip:has-text('Faixa')"); assert.deepStrictEqual(await tam(), [1500, 500], "faixa");
  for (const f of ["Céu do Não Salvo", "Noite", "Retrô (anos 90)", "Cor da raridade"]) { await page.click(`.shr-chip:has-text('${f}')`); await tam(); }
  await page.fill(".shr-leg input", "finalmente!!!"); await tam();
  // a escolha fica guardada (sem a legenda)
  const pref = await page.evaluate(() => JSON.parse(localStorage.getItem("ns_share_pref")));
  assert.strictEqual(pref.layout, "faixa"); assert.strictEqual(pref.legenda, undefined);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-acao="baixar"]')]);
  assert.strictEqual(dl.suggestedFilename(), "naosalvo-conquista-konami.png");
  assert.match(await page.textContent(".shr-msg"), /baixado/);
  // controles com nome e alvo de toque
  const pequenos = await page.$$eval("dialog.shr-dlg button, dialog.shr-dlg .shr-chip span, dialog.shr-dlg .shr-tg", (l) => l.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()));
  assert.deepStrictEqual(pequenos, []);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.shr-dlg"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("conquista bloqueada não oferece a imagem; lista de conquistas sem emoji", opts, async () => {
  const { ctx, page } = await abrirPerfil();
  await page.evaluate(() => Conquistas.detalhe({ id: "troca-1", nome: "Quer Pagar Quanto?", desc: "x", raridade: "comum", grupo: "trocas", ganha_em: null, pct: 3, progresso: { atual: 0, meta: 1 } }));
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.strictEqual(await page.$("dialog.cq-zoom [data-shr]"), null);
  assert.ok(!/\p{Extended_Pictographic}/u.test(await page.textContent("dialog.cq-zoom")), "sem emoji no detalhe");
  await page.keyboard.press("Escape");
  await page.click(".cq-vit-topo");
  await page.waitForSelector("dialog.cq-dlg[open]");
  assert.ok(!/\p{Extended_Pictographic}/u.test(await page.textContent("dialog.cq-dlg")), "sem emoji na lista");
  await ctx.close();
});
