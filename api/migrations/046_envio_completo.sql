-- 046 · "Enviar meme" completo, como o painel: quem envia já diz data, minuto de início, se é vertical, as categorias e o selo de cuidado.
--  envios.data        dia em que viralizou (opcional; o ano é o do campo ano; dia 01 = só o mês, como no acervo)
--  envios.inicio      segundo em que o vídeo começa (opcional; só YouTube)
--  envios.vertical    true/false; NULL = automático (o site descobre)
--  envios.categorias  categorias a mais, além da principal (opcional)
--  envios.cuidado_tipo  selo de cuidado (opcional; NULL = não tem). A moderação confere antes de aprovar.
-- Ao aprovar, tudo vai para o meme. Só ADICIONA (compatível com a versão anterior da API). Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE envios ADD COLUMN IF NOT EXISTS data DATE;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS inicio INT CHECK (inicio IS NULL OR inicio BETWEEN 1 AND 86400);
ALTER TABLE envios ADD COLUMN IF NOT EXISTS vertical BOOLEAN;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS categorias TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE envios ADD COLUMN IF NOT EXISTS cuidado_tipo TEXT
  CHECK (cuidado_tipo IS NULL OR cuidado_tipo IN ('racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo'));
