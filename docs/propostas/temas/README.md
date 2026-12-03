# Proposta: temas específicos (Cachorro, Copa do Mundo, BBB…)

> **É só documentação.** Esta pasta não muda nada no site: não é carregada por nenhuma página, não tem migração,
> não mexe na API nem no banco, e o `.dockerignore` já deixa a pasta `docs/` fora da imagem publicada
> (o workflow de publicação também ignora `docs/**`).

Arquivos desta pasta:

| Arquivo | O que é |
|---|---|
| `README.md` | Esta proposta, já com as decisões da revisão |
| `prototipo.html` | Protótipo navegável (abre direto no navegador, sem servidor e sem internet). É anterior à revisão: as partes de IA/comunidade dele não valem mais (ver "Decisões"). |
| `testar-palavras.mjs` | Teste com o acervo de verdade: cobertura das palavras-chave e amostra para medir **acerto** com revisão humana |
| `*.png` | Imagens do protótipo |

## Decisões da revisão (owner)

| Assunto | Decisão |
|---|---|
| **IA no site** | **Não.** Fica fora do site por LGPD (miniatura pode ter rosto de pessoa real, às vezes menor de idade), custo/carga no caminho do admin e precisão ainda desconhecida. |
| **Enriquecimento** | Roda **fora do site, pelo MCP** (`buscar_memes`, `obter_meme`, `editar_meme`, `criar_meme`): um agente do admin lê o meme e **propõe** temas da **lista fechada** (não cria tema), com o **motivo escrito**, e um humano revisa antes de publicar. Tudo no log de auditoria do MCP; roda em lote sem deploy. Se um dia houver IA, entra aqui (com contrato, retenção zero e base legal definidos), nunca no caminho do visitante. |
| **Prompt / dados** | Nunca entra dado de usuário (comentário, perfil, e-mail, IP). |
| **Selo de cuidado** (`cuidado_tipo`, migração 041) | Classificar o selo por IA é **proibido sem revisão humana**. Página do tema, "Explorar temas", busca e "Temas parecidos" tratam meme com selo **como o resto do site** (mesmo aviso, sem miniatura/compartilhar onde o site já esconde). **Não existe tema que repita o eixo do selo** (ex.: "Racismo", "Gordofobia"). |
| **Ala LGBTQIAPN+** (#183) | Continua **categoria + modo temático**, não vira tema. A sugestão por palavra **não tem termos LGBT**: só admin/MCP marcam. |
| **Seguir tema** | Temas políticos (Lula, Bolsonaro, Eleição…) revelam opinião política, dado sensível pela LGPD: **não dá para seguir** esses temas (ou o vínculo não é guardado). Fica para uma proposta própria. |
| **Nomes de família** | "TV" e "Música" colidiam com as categorias. Agora são **"Programas"** e **"Ritmos"**. |
| **Busca** | Em vez de lista fixa de pessoas no front (falsos positivos como "ronaldo" e "latino"), um **resolvedor tipo Elastic** com condições para categoria, ano e tipo de pesquisa. O grupo "Temas" da busca entra **depois**, em cima dele. |
| **Comunidade** (sugerir tema, seguir) e **IA** | Propostas próprias, depois. |

## O problema

Hoje as categorias dizem o **formato** e o tipo do meme (TV, Música, Esportes…), mas não **do que ele fala**. Quem quer
"todos os memes com cachorro" ou "todos de Copa do Mundo" não tem como achar.

## A ideia

Manter as categorias como estão e criar **temas** (1 a 5 por meme), agrupados em **famílias**, marcados pelo
admin/MCP a partir de **sugestões** que um humano confirma.

```
Meme "Vira-lata Caramelo na nota de 200"
  categoria: Imagens
  temas: Cachorro · Dinheiro · Orgulho brasileiro
```

## 1. Taxonomia

- **Tema**: assunto específico (Cachorro, BBB, Funk, Briga, Copa do Mundo, Bordão…). **1 a 5 por meme**, regra do app.
- **Família**: Animais, Esportes, Programas, Ritmos, Política, Comida, Situações, Internet.
- **Sinônimos** por tema ("cão", "vira-lata", "caramelo" → Cachorro), usados pela sugestão. Sem termos LGBT e sem
  termos que repitam o eixo do selo de cuidado.
- **Tema com menos de 3 memes** não aparece para o público.
- **`seguivel`**: falso para temas políticos (a comunidade não segue esses temas).

Rascunho do banco (**não está em `api/migrations`**; a migração real vem **depois da 043** e é conferida com a pilha
de PRs em aberto na hora de criar):

```sql
CREATE TABLE temas_familias (
  id    TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome  TEXT NOT NULL UNIQUE, icone TEXT, cor TEXT, ordem INT NOT NULL DEFAULT 0
);
CREATE TABLE temas (
  id        TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(id) <= 40),  -- "copa-do-mundo"
  nome      TEXT NOT NULL UNIQUE,
  familia   TEXT NOT NULL REFERENCES temas_familias(id) ON UPDATE CASCADE,
  sinonimos TEXT[] NOT NULL DEFAULT '{}',
  seguivel  BOOLEAN NOT NULL DEFAULT true                -- false em temas políticos (LGPD)
);
CREATE TABLE meme_temas (
  meme_id TEXT NOT NULL REFERENCES memes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  tema    TEXT NOT NULL REFERENCES temas(id) ON UPDATE CASCADE ON DELETE RESTRICT,  -- não apaga tema em uso
  origem  TEXT NOT NULL DEFAULT 'admin' CHECK (origem IN ('admin', 'mcp')),
  PRIMARY KEY (meme_id, tema)
);
CREATE INDEX meme_temas_tema_idx ON meme_temas (tema);
```

- **Remover tema que ainda tem memes**: bloqueado (`ON DELETE RESTRICT`). Para tirar, primeiro move os memes para outro
  tema (ou desmarca), e a API devolve 409 com a contagem.
- **Limite de 1 a 5 temas**: validado na API e no MCP, como as categorias extras.
- `/api/memes` passa a mandar `temas: ["cachorro", …]`, como já faz com `categorias`.

## 2. Sugestão (sem IA no site)

1. **Palavras-chave**: os sinônimos de cada tema procurados no título e na descrição, com começo de palavra
   obrigatório ("cão" não pega "narração").
2. **Pelo MCP, fora do site**: um agente do admin lê o meme (`obter_meme`), propõe temas **da lista** com o motivo, e o
   humano aprova antes de `editar_meme`. Em lote para o acervo antigo, sem deploy, tudo no log de auditoria.

### Cobertura não é acerto

Com umas 30 listas de palavras, **216 dos 313 memes (69%)** do `data.js` ganham pelo menos uma sugestão. Isso mede
**cobertura**. O acerto só sai com revisão humana: o script gera uma amostra para revisar e calcula a precisão.

```
$ node docs/propostas/temas/testar-palavras.mjs                 # cobertura por família
$ node docs/propostas/temas/testar-palavras.mjs Cachorro         # lista os memes de um tema
$ node docs/propostas/temas/testar-palavras.mjs --amostra 40 > amostra.csv
  (abre no planilha, preenche a coluna "certo" com s/n)
$ node docs/propostas/temas/testar-palavras.mjs --medir amostra.csv
```

Exemplo de erro que a revisão pega: "Eu Não Sou Cachorro Não!" é uma música, não tem cachorro.

## 3. Mostrar centenas de temas sem poluir (depois da busca nova)

| Onde | Como |
|---|---|
| Menu **Categorias** | Só os 6 a 8 temas mais populares e "Ver todos os temas" |
| Página **Explorar temas** | Busca no topo, "Em alta" e um cartão por família com os 6 maiores e "+14 temas" |
| **Página do tema** | Cabeçalho, filtro por década e formato, os memes (com selo tratado como no resto do site) e "Temas parecidos" |
| **Celular** | Gaveta que sobe de baixo, com busca e uma família aberta por vez |
| **Card e vídeo** | 2 ou 3 temas clicáveis no meme |

![Explorar temas](explorar-claro.png)
![Página do tema e cadastro no admin](tema-e-admin.png)
![Celular: Categorias e busca](celular.png)

## Ordem (fatiada)

1. **Taxonomia**: migração (depois da 043) + API + MCP. **Sem UI.** Nada muda para o visitante.
2. **Sugestão por palavra no painel**, com **medição de precisão** sobre amostra revisada.
3. **Página do tema e busca** (em cima do resolvedor da busca).
4. **Menu e gaveta no celular.**

IA e comunidade (seguir, sugerir) ficam para propostas próprias. As perguntas em aberto vão para uma issue.
