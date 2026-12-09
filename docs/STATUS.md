# Status do projeto

Atualizado em 09/12/2026. Resumo do que está no ar, do que está em revisão e do que falta. O detalhe de cada fase
continua em [`PLANO-IMPLEMENTACAO.md`](PLANO-IMPLEMENTACAO.md); o do painel em [`PLANO-ADMIN.md`](PLANO-ADMIN.md); as
pendências abertas ficam na issue #181.

## No ar (`main`)

`main` em #230. Sem PR aberto. Deploy no vp3 por Actions + Portainer (a cada 30 min); **o #230 ainda não foi promovido** e
traz as migrações 048 e 049.

| Entrega | PR |
|---|---|
| Troca de figurinhas (backend, front, vitrine e ofertas no perfil) | #159, #169, #171, #199, #202 |
| Foto do Discord removida; `/contribuir/` removido; dashboard no `/seppzone` | #170, #172 |
| Raios da home em SVG; desempenho da home (ETag/304, cache de borda) | #173, #177, #178 |
| "Hoje na história" por dia exato, com folhinha e botão Meme aleatório | #179, #207, #209 |
| Selo de cuidado no painel (migração 041) | #180 |
| Pilha do Subversivo011: ala LGBTQIAPN+, busca com sugestões, Imersivo, formato Vídeos/Imagens, minuto do YouTube, álbum paginado | #183–#192, #204 |
| Vídeo do X só mp4, Reels/TikTok recortados, sino de alertas, cabeçalho de 2009/2010 | #195–#198, #200 |
| Envio completo, ano na frente, ajustes do imersivo | #201, #205, #206, #208, #210 |
| Novo pacote de figurinhas (abertura em pilha), sons de pacote, jujuba, 404 | #211, #212, #214, #221, #222 |
| Admin mais leve: analytics e índices do log (migração 047) | #213 |
| Monitor de produção sem falso alarme | #223, #224 |
| Pilha #225–#229: correções (selo de admin, Kwai +5 moedas, ranking de figurinhas, 404 por década), envio por imagem/link (048), Memepédia por década e ano, trocas em lote e banca de pacotes, redes novas na linha do tempo | #230 (migrações renumeradas 048 e 049) |

Migrações em uso: até a **049**; a próxima livre é a 050.

## Painel admin (`/seppzone/`)

| Área | Estado |
|---|---|
| Papéis, log de auditoria, usuários e banimento | pronto |
| Acervo: memes, mídias (S3/WebP), cartas, eras, categorias, selo de cuidado | pronto |
| Moderação por consenso, voto cego, remoções (72 h), artes de cartas | pronto |
| Memepédia (editor, filtros, histórico) | pronto |
| Comunidade e Contribuidores (ex-`/dashboard`), CSV | pronto |
| Visão geral e navegação do site (analytics anônimo), lista de vídeos que não tocam | pronto |
| MCP: 16 ferramentas, chaves por escopo, `llms.txt` | em produção; falta o teste com cliente MCP real |
| `ADMIN_TOKEN` | **ainda ativo** nas 3 stacks; falta criar o secret `naosalvo_hmac_key` e tirar o token |
| Regras de XP/moedas editáveis na tela e `/api/admin/resumo` | falta (regras já vivem em `regras_economia`) |
| Lacunas (`admin-lacunas.md`) | paginação no servidor, restaurar memes removidos, exclusão em lote, CSV do log |
| Bucket S3 | listagem anônima pública (restringir a `GetObject` em `midias/*`); imagens órfãs sem limpeza |

Integrações: Discord (login), S3/MinIO (`s3.fishlab.com.br`), YouTube (`YT_API_KEY` **sem secret** na stack: visualizações
reais e a verificação de vídeos bloqueados rodam em modo reduzido), MCP, Cloudflare (regras de cache por criar).

## Decisões

- **IA fica segurada**: primeiro pelas implicações legais (LGPD, miniaturas com rostos, dado de usuário no prompt), depois pelo custo no servidor.
- **Enriquecimento de dados via MCP**, em tarefa avulsa e com revisão humana; não integrado ao site.
- **Busca inteligente**: resolvedor tipo Elastic, com condições para categoria, ano e tipo de pesquisa, no lugar da lista fixa de pessoas no front.
- **Temas (#185)**: lista fechada, sem tema que duplique o selo de cuidado, sem tema LGBTQIAPN+ (continua categoria e ala), sem "seguir" tema político (dado sensível).

## Pendências

- Issue #181: simulação de moeda, backfill de `comentarios.usuario_id`, barra de teto diário, teste ponta a ponta das trocas, LGPD de `trocas`, regras do Cloudflare, limpeza de branch.
- **Testes de front não rodam no CI** (Playwright). O CI verde cobre sintaxe, imagens, `?v=`, testes da API (os que precisam de banco são pulados sem `TEST_DB_NAME`) e migrações do zero. Rodar a bateria completa antes de promover. O #230 passou só nesses checks.
- Operação: proteção do `main` (a API responde "não protegido"), cópia do backup fora do servidor e backup do S3, cache e SSL no Cloudflare, antiabuso, rotação de segredos, `YT_API_KEY` como secret.
- Produto: jujuba na economia, conferência em 360 px (linha do tempo, viewer, álbum), rótulo de 5 px cortado em 2 vídeos da era Tumblr, carregar `linha-imersiva.js`/`.css` (~69 KB) só com o imersivo ligado, revisão jurídica das páginas legais.
- Deploy: a API e as migrações sobem antes do front. Nunca editar migração já aplicada.

## Como rodar os testes localmente

```bash
# API (Postgres descartável; o nome do banco precisa conter "test")
docker run -d --name pg-test -e POSTGRES_USER=naosalvo -e POSTGRES_PASSWORD=ci-descartavel -e POSTGRES_DB=naosalvo_test -p 55432:5432 postgres:14
TEST_DB_NAME=naosalvo_test TEST_DB_HOST=127.0.0.1 TEST_DB_PORT=55432 TEST_DB_USER=naosalvo TEST_DB_PASSWORD=ci-descartavel bash scripts/ci/run-api-tests.sh
# Front (Playwright; use PLAYWRIGHT_MODULE e CHROMIUM_PATH se não houver o pacote completo)
node --test tests/front-busca.test.js
```

Dica: o `sharp` não carrega a partir de compartilhamento de rede (UNC) no Windows; rode os testes numa cópia local.
