# Proposta: temas específicos (Cachorro, Copa do Mundo, BBB…)

> **É só uma sugestão.** Esta pasta não muda nada no site: não é carregada por nenhuma página, não tem migração,
> não mexe na API nem no banco, e o `.dockerignore` já deixa a pasta `docs/` fora da imagem publicada
> (o workflow de publicação também ignora `docs/**`). Dá para fazer o merge sem risco, ou só ler e decidir depois.

Arquivos desta pasta:

| Arquivo | O que é |
|---|---|
| `README.md` | Esta proposta |
| `prototipo.html` | Protótipo navegável (abre direto no navegador, sem servidor e sem internet): Explorar temas, página do tema, cadastro no admin, celular, busca. Claro e escuro. |
| `testar-palavras.mjs` | Teste com o acervo de verdade: quantos memes ganhariam tema só com palavras-chave. Rode da raiz com `node docs/propostas/temas/testar-palavras.mjs`. |
| `*.png` | Imagens do protótipo |

## O problema

Hoje as categorias são gerais (Vídeos, TV, Música, Fotos, Cultura, Zoeira, Esportes). Elas dizem o **formato** do meme,
mas não **do que ele fala**. Quem quer "todos os memes com cachorro" ou "todos de Copa do Mundo" não tem como achar.

## A ideia em uma frase

Manter as categorias de hoje como **formato** (uma por meme) e criar **temas** (vários por meme), agrupados em
**famílias**, com o site **sugerindo os temas sozinho** no cadastro e o admin só confirmando.

```
Meme "Vira-lata Caramelo na nota de 200"
  formato (categoria de hoje): Fotos
  temas: Cachorro · Dinheiro · Orgulho brasileiro
  famílias: Animais · Situações
```

## 1. Como organizar

- **Tema**: assunto específico, como Cachorro, BBB, Funk, Briga, Copa do Mundo ou Bordão. Um meme tem de 1 a 5 temas.
- **Família**: agrupa os temas (Animais, Esportes, TV, Música, Política, Comida, Situações, Internet…). Com umas 8 a
  10 famílias, centenas de temas ficam organizadas.
- **Sinônimos** de cada tema ("cão", "vira-lata", "caramelo" → Cachorro). Servem para a sugestão automática e para a
  busca.
- **Tema com menos de 3 memes** não aparece para o público, até crescer. Isso evita página vazia e lista poluída.

Rascunho do banco (no mesmo estilo da `meme_categorias` da migração 035; **não está em `api/migrations`**, é só ilustração):

```sql
CREATE TABLE temas_familias (id TEXT PRIMARY KEY, nome TEXT NOT NULL, icone TEXT, cor TEXT, ordem INT DEFAULT 0);
CREATE TABLE temas (
  id        TEXT PRIMARY KEY,                       -- "cachorro"
  nome      TEXT NOT NULL UNIQUE,                   -- "Cachorro"
  familia   TEXT NOT NULL REFERENCES temas_familias(id),
  sinonimos TEXT[] NOT NULL DEFAULT '{}'            -- {"cao","vira-lata","caramelo"}
);
CREATE TABLE meme_temas (
  meme_id TEXT NOT NULL REFERENCES memes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  tema    TEXT NOT NULL REFERENCES temas(id) ON UPDATE CASCADE,
  origem  TEXT NOT NULL DEFAULT 'admin',            -- admin | sugestao | comunidade
  PRIMARY KEY (meme_id, tema)
);
```

O `/api/memes` passaria a mandar `temas: ["cachorro", …]`, como já faz com `categorias`.

## 2. O site reconhecendo os temas sozinho

Três níveis, do mais simples ao mais esperto. **O admin sempre confirma**: o site só sugere.

1. **Palavras-chave** (grátis e na hora): procura os sinônimos de cada tema no título e na descrição.
2. **Dados do vídeo**: o mesmo, usando também o título, a descrição, as tags e as legendas do YouTube (ou do post
   no X/TikTok/Instagram).
3. **Inteligência artificial** (opcional): manda texto e miniatura para um modelo com visão, com a **lista fechada de
   temas** (ele não inventa tema novo), e recebe cada tema com o nível de certeza. Custa centavos por meme e roda só no
   cadastro. Os memes que já existem podem ser classificados de uma vez e revisados em lote (dá para usar o MCP).

No painel, a sugestão aparece já marcada quando a certeza é alta, com o **motivo** escrito
("'vira-lata caramelo' na descrição"). Quando o admin desmarca uma sugestão, isso vira exemplo para melhorar as próximas.

### O teste com o acervo de hoje (`testar-palavras.mjs`)

Com umas 30 listas de palavras, **216 dos 313 memes (69%)** do `data.js` já ganhariam pelo menos um tema. O teste
também mostra por que o admin precisa confirmar:

- "cão" pegava "narra**ção**" até exigir começo de palavra;
- "Eu Não Sou Cachorro Não!" é uma música, não tem cachorro.

```
$ node docs/propostas/temas/testar-palavras.mjs
Animais: Cachorro 8 · Gato 2 · Galinhas 3 · Bode 1
Esportes: Futebol 10 · Copa do Mundo 10 · Narração 4
TV: BBB 10 · Auditório 16 · Telejornal 32 · Novela 2 · Humorístico 30
…
Memes com pelo menos 1 tema: 216 de 313 (69%)
```

## 3. Mostrar centenas de temas sem poluir

| Onde | Como |
|---|---|
| Menu **Categorias** | Só os 6 a 8 temas mais populares e "Ver todos os temas" |
| Página **Explorar temas** | Busca no topo, linha "Em alta" e um cartão por família com os 6 maiores e "+14 temas" |
| **Página do tema** | Cabeçalho, filtro por década e formato (ex.: Cachorro + anos 2000 + TV), os memes e "Temas parecidos" |
| **Celular** | O menu Categorias vira uma gaveta que sobe de baixo, com busca, favoritos primeiro e uma família aberta por vez |
| **Busca** (já existe) | Um grupo "Temas" nas sugestões: digitar "cachor" já oferece o tema Cachorro |
| **Card e vídeo** | 2 ou 3 temas clicáveis no meme |

![Explorar temas](explorar-claro.png)
![Explorar temas, escuro](explorar-escuro.png)
![Página do tema e cadastro no admin](tema-e-admin.png)
![Celular: Categorias e busca](celular.png)

## 4. Extras (depois)

- **Comunidade sugere temas**: quem está logado sugere um tema num meme, a moderação aprova e a pessoa ganha XP.
- **Seguir tema**: a pessoa recebe um aviso quando entra meme novo de um tema que ela segue.

## Ordem sugerida, se for aprovada

1. Tabelas `temas_familias`, `temas` e `meme_temas` + temas no `/api/memes` + campo no cadastro com a sugestão por
   palavras-chave. Até aqui, nada muda para o visitante.
2. Página do tema, "Explorar temas", menu Categorias e o grupo "Temas" na busca.
3. Dados do vídeo e inteligência artificial na sugestão; classificar os memes antigos em lote.
4. Extras da comunidade.

Cada etapa sai num PR separado, com testes, e o site continua funcionando igual entre uma e outra.
