-- 037 · Categoria "LGBTQIAPN+" e os memes que entram nela.
-- Entra como categoria EXTRA (meme_categorias): cada meme continua na sua categoria principal e passa a aparecer
-- também no filtro LGBTQIAPN+. Ainda sem visual próprio (os raios coloridos vêm depois).
-- Memes: os cadastrados com "lgbt" no identificador (a marca usada no cadastro pelo MCP) e outros da cultura LGBTQIAPN+
-- brasileira escolhidos à mão (Vera Verão/Jorge Lafond, Lacraia, Lorelay Fox, Clodovil e quadros sobre ser gay).
-- Ficaram de fora vídeos em que "gay"/"viado"/"bicha" aparece como xingamento ou piada às custas de alguém.
-- Meme que não existe no banco é ignorado. Idempotente.
SET LOCAL lock_timeout = '5s';

INSERT INTO categorias (nome, icone, emoji, ordem)
VALUES ('LGBTQIAPN+', 'star', '🏳️‍🌈', (SELECT COALESCE(max(ordem), 0) + 1 FROM categorias))
ON CONFLICT (nome) DO NOTHING;

INSERT INTO meme_categorias (meme_id, categoria)
SELECT m.id, 'LGBTQIAPN+'
  FROM memes m
 WHERE m.categoria <> 'LGBTQIAPN+'
   AND (m.id LIKE '%lgbt%' OR m.id IN (
     'vera-verao-epa-bicha-nao',
     'vai-lacraia',
     'lorelay-fox-ai-jesus-nazareno',
     'clodovil-para-xuxa',
     'comedia-mtv-lado-bom-de-ser-gay',
     'casos-de-familia-os-gays-sao-melhores'))
ON CONFLICT DO NOTHING;
