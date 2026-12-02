-- 041 · Selo de cuidado no banco: memes com conteúdo preconceituoso (racismo, LGBTQIAPN+fobia, machismo, capacitismo,
-- xenofobia, intolerância religiosa, gordofobia, etarismo) ficam borrados até a pessoa escolher ver, sem nota, curtida,
-- comentário nem compartilhamento. Antes o selo só existia no data.js (à mão); agora o painel e o MCP marcam.
--  cuidado_tipo  o tema (o site mostra o texto padrão, a lei e os links de ONGs e denúncia desse tema)
--  cuidado_nota  uma ou duas frases sobre o porquê deste meme específico (opcional)
-- Leva para o banco os 2 selos que já existiam no data.js. Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE memes ADD COLUMN IF NOT EXISTS cuidado_tipo TEXT
  CHECK (cuidado_tipo IS NULL OR cuidado_tipo IN ('racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo'));
ALTER TABLE memes ADD COLUMN IF NOT EXISTS cuidado_nota TEXT CHECK (cuidado_nota IS NULL OR length(cuidado_nota) <= 600);
CREATE INDEX IF NOT EXISTS memes_cuidado_idx ON memes (cuidado_tipo) WHERE cuidado_tipo IS NOT NULL;

UPDATE memes SET cuidado_tipo = 'racismo', cuidado_nota = 'A letra ofende mulheres negras e foi considerada racista pela Justiça do Rio de Janeiro, que condenou a gravadora a indenizar entidades de combate ao racismo.' WHERE id = 'veja-os-cabelos-dela' AND cuidado_tipo IS NULL;
UPDATE memes SET cuidado_tipo = 'racismo', cuidado_nota = 'A piada do vídeo é sobre a cor da pele de uma pessoa negra. Isso tem nome: racismo recreativo. Desde 2023 a lei prevê pena maior quando o racismo é cometido em contexto de descontração, diversão ou recreação (Lei 14.532/2023).' WHERE id = 'cade-o-richard' AND cuidado_tipo IS NULL;
