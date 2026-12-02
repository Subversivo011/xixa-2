# Cloudflare: cache para deixar a página inicial rápida

Medido em 02/12/2026: os arquivos estáticos (css, js, imagens) já vêm do cache da borda (`cf-cache-status: HIT`, ~70 ms), mas o HTML e a API vêm sempre do servidor (`DYNAMIC`, 0,3 a 1,3 s). As regras abaixo põem HTML e JSON público na borda. O código (PR de desempenho) já manda os cabeçalhos certos: `s-maxage`, `stale-while-revalidate` e `ETag`.

Painel: Cloudflare → domínio `fishlab.com.br` → **Caching → Cache Rules** (ou Rules → Cache Rules) → **Create rule**.

## Regra 1 · HTML das páginas públicas
- Nome: `naosalvo html`
- Quando: `Hostname` igual a `naosalvo.fishlab.com.br` **E** (`URI Path` igual a `/` **OU** `URI Path` termina com `.html`) **E** `URI Path` não começa com `/seppzone`
- Então: **Eligible for cache**
  - Edge TTL: **Ignore cache-control header and use this TTL** → 2 minutos
  - Browser TTL: **Respect origin** (o nginx não manda cache para html, então o navegador revalida)
- Efeito: `/` passa de ~0,6 a 1,3 s para ~70 ms na maioria das visitas. Mudança publicada demora até 2 min para aparecer (e o deploy pode purgar, ver abaixo).

## Regra 2 · API pública de leitura
- Nome: `naosalvo api publica`
- Quando: `Hostname` igual a `naosalvo.fishlab.com.br` **E** `URI Path` está em: `/api/memes`, `/api/links/aprovados`, `/api/cartas`, `/api/eras`, `/api/categorias`, `/api/sobedesce`, `/api/ranking`
- Então: **Eligible for cache**
  - Edge TTL: **Use cache-control header if present, bypass cache if not**
  - Browser TTL: **Respect origin**
- Importante: **não** inclua `/api/eu`, `/api/carteira`, `/api/visita`, `/api/album`, `/api/trocas`, `/api/admin/*` nem qualquer rota que dependa de login. Elas ficam fora da regra e continuam `DYNAMIC`.
- Para a regra valer, a rota precisa mandar `Cache-Control: public` com `s-maxage` ou `max-age`. `/api/memes` e `/api/links/aprovados` já mandam. As outras mandam `max-age`, o que também basta no modo acima.
- Query string: o Cloudflare usa a URL inteira como chave (inclui `?limite=500&offset=500`), o que é o desejado.

## Regra 3 (opcional) · Não cachear o que não deve
- Nome: `naosalvo sem cache`
- Quando: `URI Path` começa com `/api/admin/` **OU** `URI Path` igual a `/versao.json` **OU** começa com `/seppzone`
- Então: **Bypass cache**
- Coloque esta regra **em primeiro lugar** na lista (a ordem importa).

## Outros ajustes no painel
- **Speed → Optimization → Content Optimization**: ligue **Brotli**. Desligue **Rocket Loader** (adia o JS e atrasa a hidratação da home; o site já carrega scripts no fim do body).
- **Speed → Optimization → Protocol Optimization**: HTTP/3 e Early Hints ligados (Early Hints deixa o navegador pedir css e fontes antes do HTML chegar).
- **Caching → Configuration → Tiered Cache**: ligue **Smart Tiered Cache** (menos idas ao servidor de origem em visitantes de regiões diferentes).
- **Caching → Configuration → Browser Cache TTL**: **Respect Existing Headers**.

## Purgar o cache depois de um deploy
Com a regra 1 ativa, o HTML novo pode demorar até 2 min. Para forçar na hora: **Caching → Configuration → Purge Cache → Custom Purge** → URLs `https://naosalvo.fishlab.com.br/` e `https://naosalvo.fishlab.com.br/api/memes`. Também dá para automatizar com um passo na action de deploy (`POST /zones/{zone_id}/purge_cache`, token com permissão **Cache Purge**).

## Como conferir
```
curl -sI https://naosalvo.fishlab.com.br/ | grep -i -E "cf-cache-status|age"
curl -sI "https://naosalvo.fishlab.com.br/api/memes?limite=500&offset=0" | grep -i -E "cf-cache-status|age|etag"
```
Na primeira chamada vem `MISS`/`DYNAMIC`; na segunda, `HIT` com `age`. Rotas de login (`/api/eu`) devem seguir `DYNAMIC`.
