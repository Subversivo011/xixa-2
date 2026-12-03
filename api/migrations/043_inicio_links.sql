-- 043 · Minuto de início também para os links que chegam pela comunidade e pelos envios.
--  links_sugeridos.inicio  segundo em que o vídeo começa (o ?t= do link colado). NULL = do começo.
--  Memes que vieram de envios aprovados: o link original (envios.url) guardava o minuto (…?t=1m30s, &t=90,
--  #t=2m, start=45), mas o meme nasceu sem ele. Aqui o minuto é recuperado, só quando o vídeo do meme ainda é o
--  do link e o meme não tem início escolhido. Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE links_sugeridos ADD COLUMN IF NOT EXISTS inicio INT CHECK (inicio IS NULL OR inicio BETWEEN 1 AND 86400);

WITH env AS (
  SELECT DISTINCT ON (e.meme_id) e.meme_id,
         substring(e.url from '(?:youtu\.be/|[?&]v=|/shorts/|/embed/|/live/)([A-Za-z0-9_-]{11})') AS yt,
         lower(substring(e.url from '[?&#](?:t|start)=([0-9]{1,6}[hms0-9]{0,12})')) AS t
    FROM envios e
   WHERE e.status = 'aprovado' AND e.meme_id IS NOT NULL AND e.url ~ '[?&#](t|start)=[0-9]'
   ORDER BY e.meme_id, e.id DESC
), seg AS (
  SELECT meme_id, yt,
         CASE WHEN t ~ '^[0-9]{1,6}$' THEN t::int
              ELSE COALESCE(substring(t from '([0-9]{1,2})h')::int, 0) * 3600
                 + COALESCE(substring(t from '([0-9]{1,4})m')::int, 0) * 60
                 + COALESCE(substring(t from '([0-9]{1,6})s')::int, 0) END AS s
    FROM env WHERE t ~ '^([0-9]{1,6}|([0-9]{1,2}h)?([0-9]{1,4}m)?([0-9]{1,6}s)?)$'
)
UPDATE memes m SET inicio = seg.s
  FROM seg
 WHERE m.id = seg.meme_id AND m.inicio IS NULL AND m.youtube_id = seg.yt AND seg.s BETWEEN 1 AND 86400;
