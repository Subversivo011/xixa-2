# Status do projeto

Atualizado em 02/12/2026. Resumo do que está no ar, do que está em revisão e do que falta. O detalhe de cada fase
continua em [`PLANO-IMPLEMENTACAO.md`](PLANO-IMPLEMENTACAO.md); as pendências abertas ficam na issue #181.

## No ar (`main`)

| Entrega | PR / issue | Observação |
|---|---|---|
| Economia de trocas de figurinhas | #159, #169 | Troca 1 por 1, só repetidas, mesma raridade. Razão idempotente, limites diários, mural e proposta direta. `POST /api/album/reciclar` responde 410 |
| Foto do Discord removida do perfil | #172 | Migração 039. `usar_foto` é legado: aceito e ignorado |
| `/contribuir/` removido; dashboard no `/seppzone` | #172, #170 | Redirect do `/contribuir/`; lacunas do painel em `admin-lacunas.md` |
| Raios da home em SVG animado | #173 | Sem pixelização, `prefers-reduced-motion` respeitado |
| Desempenho da home | #177, #178 | ETag/304 e `s-maxage` em `/api/memes` e `/api/links/aprovados`; busca do acervo em paralelo. Falta criar as regras no Cloudflare (`cloudflare-desempenho.md`) |
| "Hoje na história" por dia exato | #179 | Slides que passam sozinhos, bolinhas, dia do relógio da pessoa |
| Selo de cuidado no painel | #180 | Migração 041; tema e porquê no cadastro do meme, API pública, seed e MCP |

## Em revisão (pilha empilhada, base `dev`)

Os PRs #183 a #191 do Subversivo011 são **empilhados**: cada um contém os anteriores. Ordem de merge: 183, 184, 186,
187, 188, 189, 190, 191. Resumo das revisões:

| PR | O que traz | Ressalvas (resolvidas no PR de correções ou abertas) |
|---|---|---|
| #183 | Ala LGBTQIAPN+ (modo temático) | Teste fora do CI; `ALA_FORA` por URL com `.html`; filtro só onde `viewer.js` carrega |
| #184 | Busca com sugestões | ArrowUp e debounce (corrigidos); pessoas por palavra geram falso positivo; `imersiva` ligada por padrão e `/api/ranking?limite=100` na home pesam contra o #177 |
| #185 | Proposta de temas (só docs) | IA segurada; ver decisões abaixo |
| #186 | Botão Imersivo por época | Só CSS; depende da imersiva ligada por padrão |
| #187 | Avatar da busca sem iniciais | Só estético |
| #188 | Vídeos/Imagens viram filtro de formato; "Fotos" vira "Imagens" (migração 042) | Alias "Fotos" na API/MCP (corrigido); formato por `tipo`, não por categoria |
| #189 | Minuto do link do YouTube (migração 043) | Overflow na migração (corrigido); `/api/links/aprovados` mistura string e objeto; admin não vê o minuto |
| #190 | Miniatura alinhada no topo do card | Padding zerado nos cards |
| #191 | Paginação do álbum numa linha | Perdeu o salto de bloco; `addEventListener` no `MediaQueryList` (corrigido) |

PR de correções: `fix/pos-revisao-pilha` (em cima do #191). Migrações em uso: até a **043**; a próxima livre é a 044.

## Pilha #195–#198 (integrada em um PR)

| PR | O que é | Observação |
|---|---|---|
| #195 | Vídeo do X toca só o mp4; Reels/TikTok recortados (migração 044) | Lê o endpoint público de incorporação do X; falhou, volta ao embed. `VIDEO_X=0` desliga a busca. Risco de termos do X aceito pelo dono |
| #196 | Cabeçalho de 2009/2010 no molde dos outros anos | |
| #197 | Chave "Imersivo" na linha do tempo completa | Ligado por padrão, **menos** com economia de dados, rede 2g/3g ou movimento reduzido (`imersivaPadrao()` em `common.js`). A escolha explícita sempre vale |
| #198 | Sino do player do YouTube vira o botão de alertas | |

Pendente do #197: carregar `linha-imersiva.js`/`.css` (~69 KB, ~15 KB comprimido) só quando o imersivo estiver ligado.

## Decisões

- **IA fica segurada**: primeiro pelas implicações legais (LGPD, miniaturas com rostos, dado de usuário no prompt), depois pelo custo no servidor.
- **Enriquecimento de dados via MCP**, em tarefa avulsa e com revisão humana; não integrado ao site.
- **Busca inteligente**: resolvedor tipo Elastic, com condições para categoria, ano e tipo de pesquisa, no lugar da lista fixa de pessoas no front.
- **Temas (#185)**: lista fechada, sem tema que duplique o selo de cuidado, sem tema LGBTQIAPN+ (continua categoria e ala), sem "seguir" tema político (dado sensível).

## Pendências

- Issue #181: simulação de moeda, backfill de `comentarios.usuario_id`, barra de teto diário, teste ponta a ponta das trocas, LGPD de `trocas`, regras do Cloudflare, limpeza de branch.
- **Testes de front não rodam no CI** (Playwright). O CI verde cobre sintaxe, imagens, `?v=`, testes da API (os que precisam de banco são pulados sem `TEST_DB_NAME`) e migrações do zero. Rodar a bateria completa localmente antes de promover para a `main`.
- Deploy: a API e as migrações sobem antes do front (fundos-bandeira do gatinho e rename "Fotos" → "Imagens").

## Como rodar os testes localmente

```bash
# API (Postgres descartável; o nome do banco precisa conter "test")
docker run -d --name pg-test -e POSTGRES_USER=naosalvo -e POSTGRES_PASSWORD=ci-descartavel -e POSTGRES_DB=naosalvo_test -p 55432:5432 postgres:14
TEST_DB_NAME=naosalvo_test TEST_DB_HOST=127.0.0.1 TEST_DB_PORT=55432 TEST_DB_USER=naosalvo TEST_DB_PASSWORD=ci-descartavel bash scripts/ci/run-api-tests.sh
# Front (Playwright; use PLAYWRIGHT_MODULE e CHROMIUM_PATH se não houver o pacote completo)
node --test tests/front-busca.test.js
```

Dica: o `sharp` não carrega a partir de compartilhamento de rede (UNC) no Windows; rode os testes numa cópia local.
