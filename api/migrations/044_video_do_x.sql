-- 044 · Vídeo de post do X tocando no player do site (só o vídeo, sem o card do post).
-- Quando o meme tem video_url de um post do X, a API lê do endpoint público de incorporação do X o endereço do
-- arquivo do vídeo (video.twimg.com) e a capa (pbs.twimg.com) e guarda aqui. Nada é baixado: só o endereço.
--  video_arquivo  mp4 do vídeo (até 720p)        video_capa  imagem de capa do vídeo
--  video_largura / video_altura  tamanho original (vídeo em pé quando altura > largura)
-- Sem esses campos (post sem vídeo, X fora do ar), o site continua mostrando o post do X como antes.
-- Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE memes ADD COLUMN IF NOT EXISTS video_arquivo TEXT
  CHECK (video_arquivo IS NULL OR (length(video_arquivo) <= 500 AND video_arquivo ~ '^https://video\.twimg\.com/'));
ALTER TABLE memes ADD COLUMN IF NOT EXISTS video_capa TEXT
  CHECK (video_capa IS NULL OR (length(video_capa) <= 500 AND video_capa ~ '^https://pbs\.twimg\.com/'));
ALTER TABLE memes ADD COLUMN IF NOT EXISTS video_largura INT CHECK (video_largura IS NULL OR video_largura BETWEEN 1 AND 10000);
ALTER TABLE memes ADD COLUMN IF NOT EXISTS video_altura INT CHECK (video_altura IS NULL OR video_altura BETWEEN 1 AND 10000);
