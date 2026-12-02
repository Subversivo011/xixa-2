-- 035 · Meme com: minuto de início do vídeo do YouTube, formato vertical escolhido no painel, vídeo do X/Instagram/TikTok/Facebook
-- e mais de uma categoria.
--  inicio     segundos em que o vídeo começa (link do YouTube com ?t=1m30s). NULL = do começo.
--  vertical   true = vídeo em pé (player de vídeo curto da época); false = deitado (player do YouTube da época);
--             NULL = o site decide sozinho (lista de Shorts conhecidos e detecção pela miniatura).
--  video_url  link do post do X (Twitter), Instagram, TikTok ou Facebook quando o vídeo não está no YouTube. Toca dentro do
--             player da época pelo embed público da rede (quem não tem conta lá também assiste).
--  meme_categorias  categorias a mais além da principal (memes.categoria continua sendo a principal).
-- Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE memes ADD COLUMN IF NOT EXISTS inicio INT CHECK (inicio IS NULL OR inicio BETWEEN 0 AND 86400);
ALTER TABLE memes ADD COLUMN IF NOT EXISTS vertical BOOLEAN;
ALTER TABLE memes ADD COLUMN IF NOT EXISTS video_url TEXT
  CHECK (video_url IS NULL OR (length(video_url) <= 300 AND video_url ~ '^https://(www\.)?(x\.com|instagram\.com|tiktok\.com|facebook\.com)/'));

CREATE TABLE IF NOT EXISTS meme_categorias (
  meme_id   TEXT NOT NULL REFERENCES memes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  categoria TEXT NOT NULL REFERENCES categorias(nome) ON UPDATE CASCADE,
  PRIMARY KEY (meme_id, categoria)
);
CREATE INDEX IF NOT EXISTS meme_categorias_categoria_idx ON meme_categorias (categoria);
