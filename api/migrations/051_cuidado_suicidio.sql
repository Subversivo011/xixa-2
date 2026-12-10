-- Selo de cuidado: novo tema "suicidio" (piada ou menção a suicídio). O site mostra o aviso, a lei e onde pedir ajuda (CVV 188).
ALTER TABLE memes DROP CONSTRAINT IF EXISTS memes_cuidado_tipo_check;
ALTER TABLE memes ADD CONSTRAINT memes_cuidado_tipo_check
  CHECK (cuidado_tipo IS NULL OR cuidado_tipo IN ('racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo', 'suicidio'));
ALTER TABLE envios DROP CONSTRAINT IF EXISTS envios_cuidado_tipo_check;
ALTER TABLE envios ADD CONSTRAINT envios_cuidado_tipo_check
  CHECK (cuidado_tipo IS NULL OR cuidado_tipo IN ('racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo', 'suicidio'));
