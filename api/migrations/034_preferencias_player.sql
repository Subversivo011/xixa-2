-- 034 · Preferências do player salvas na conta: sons da época e alertas da época (avisos de MSN, scrap, Zap...).
-- NULL = a pessoa nunca mexeu: vale o padrão do site (sons ligados; alertas ligados, menos nos vídeos dos últimos 3 anos).
-- true/false = escolha da pessoa, que vale em todos os players e em qualquer aparelho em que ela entrar.
-- Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS sons_epoca BOOLEAN;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS alertas_epoca BOOLEAN;
