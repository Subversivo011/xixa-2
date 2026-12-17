// Service worker do Não Salvo (app instalável).
// - Páginas: rede primeiro; sem internet, a última cópia vista; sem cópia, a página "Sem conexão" (offline.html).
// - JS e CSS com ?v=: cache primeiro (o arquivo de uma versão nunca muda). Imagens: cópia guardada na hora e atualizada por trás.
// - /api, /mcp, login e o painel nunca passam pelo cache (dados sempre do servidor).
// A versão abaixo muda junto com o ?v= do site: ao publicar, o app pega a versão nova e apaga a velha.
const VERSAO = "20261231zzzc";
const SHELL = "ns-shell-" + VERSAO, PAGINAS = "ns-paginas-" + VERSAO, IMAGENS = "ns-imagens-v1";
const MAX_IMAGENS = 250, MAX_PAGINAS = 40;
const PRECACHE = ["/offline.html", "/icones/app-192.png", "/logo-word.png", "/manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("ns-") && ![SHELL, PAGINAS, IMAGENS].includes(k)).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const fora = (u) => /^\/(api|mcp|seppzone|dashboard)(\/|$)/.test(u.pathname) || u.pathname === "/sw.js" || u.pathname === "/versao.json";
async function aparar(nome, max) {
  const c = await caches.open(nome), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
async function pagina(req) {
  const c = await caches.open(PAGINAS);
  try {
    const r = await fetch(req);
    if (r.ok && r.type === "basic") { c.put(req, r.clone()).then(() => aparar(PAGINAS, MAX_PAGINAS)); }
    return r;
  } catch (e) {
    return (await c.match(req, { ignoreSearch: false })) || (await c.match(req, { ignoreSearch: true })) || (await caches.match("/offline.html"));
  }
}
async function versionado(req) {
  const achou = await caches.match(req);
  if (achou) return achou;
  const r = await fetch(req);
  if (r.ok) (await caches.open(SHELL)).put(req, r.clone());
  return r;
}
async function imagem(req) {
  const c = await caches.open(IMAGENS), achou = await c.match(req);
  const rede = fetch(req).then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()).then(() => aparar(IMAGENS, MAX_IMAGENS)); return r; }).catch(() => null);
  return achou || (await rede) || Response.error();
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    if (fora(u)) return;
    if (req.mode === "navigate") return e.respondWith(pagina(req));
    if (/\.(js|css)$/.test(u.pathname) && u.searchParams.has("v")) return e.respondWith(versionado(req));
    if (req.destination === "image" || /\.(png|jpe?g|webp|gif|svg)$/i.test(u.pathname)) return e.respondWith(imagem(req));
    return;
  }
  // letras do Google Fonts: cópia guardada (o site continua bonito sem internet)
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(imagem(req));
});
