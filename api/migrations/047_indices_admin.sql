-- 047 · Painel admin mais rápido: índices para os filtros do log de auditoria.
-- /api/admin/log ordena por id DESC e filtra por acao ou usuario_id; sem índice, uma ação rara varre o log inteiro
-- de trás para frente (o log cresce a cada ação de admin, moderação, envio, voto...). Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

CREATE INDEX IF NOT EXISTS log_auditoria_acao_id_idx ON log_auditoria (acao, id DESC);
CREATE INDEX IF NOT EXISTS log_auditoria_usuario_id_idx ON log_auditoria (usuario_id, id DESC);
