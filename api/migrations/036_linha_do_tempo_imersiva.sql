-- 036 · Preferência "Linha do tempo imersiva" da página inicial (a seção veste o visual da década escolhida).
-- NULL = nunca mexeu (versão limpa, a padrão); true/false = escolha da pessoa, que vale em qualquer aparelho.
-- Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS linha_imersiva BOOLEAN;
