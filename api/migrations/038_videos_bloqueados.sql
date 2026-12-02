-- 038 · Vídeos do YouTube que não tocam no site (o player embutido devolveu erro).
-- O site avisa sozinho quando o YouTube recusa o vídeo (removido, privado, incorporação desligada ou restrição de idade),
-- e o painel lista esses memes para a equipe trocar o link por outro upload que toque.
-- Uma linha por meme + vídeo: se o link do meme mudar, o aviso antigo deixa de valer (o painel só mostra o do link atual).
-- Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS videos_bloqueados (
  meme_id      TEXT NOT NULL REFERENCES memes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  youtube_id   TEXT NOT NULL CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  codigo       INT  NOT NULL,              -- código do erro do player do YouTube (2, 5, 100, 101, 150)
  vezes        INT  NOT NULL DEFAULT 1,
  primeira_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultima_em    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (meme_id, youtube_id)
);
