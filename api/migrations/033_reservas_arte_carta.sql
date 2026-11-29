-- 033 · Reserva de carta para produzir a arte (página temporária enviar-arte.html).
-- Quem está logado reserva uma carta sem arte por 48 h: ela fica "em produção por @apelido" e só essa pessoa pode mandar
-- arte para ela nesse prazo. Passou o prazo sem envio, a carta volta ao normal (a reserva vira 'expirada').
-- Só ADICIONA. Idempotente.
--  status: ativa (dentro do prazo) · concluida (a arte foi enviada) · cancelada (a pessoa desistiu) · expirada (prazo acabou).
--  A expiração é aplicada na LEITURA e na hora de reservar/enviar (sem cron): "ativa" com expira_em no passado vale como livre.
--  Uma reserva ativa por carta (índice único parcial); quem reserva trava a carta e marca as vencidas como expiradas antes de inserir.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS reservas_arte_carta (
  id          BIGSERIAL PRIMARY KEY,
  carta_id    TEXT NOT NULL REFERENCES cartas(id) ON UPDATE CASCADE ON DELETE CASCADE,
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa', 'concluida', 'cancelada', 'expirada')),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
  expira_em   TIMESTAMPTZ NOT NULL,
  encerrada_em TIMESTAMPTZ,
  CHECK (expira_em > criado_em)
);

CREATE UNIQUE INDEX IF NOT EXISTS reservas_arte_ativa_uq ON reservas_arte_carta (carta_id) WHERE status = 'ativa';
CREATE INDEX IF NOT EXISTS reservas_arte_usuario_idx ON reservas_arte_carta (usuario_id, status);
CREATE INDEX IF NOT EXISTS reservas_arte_carta_idx ON reservas_arte_carta (carta_id, criado_em DESC);
