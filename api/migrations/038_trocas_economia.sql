-- 038 · Economia de troca de figurinhas (issue #159): troca entre usuários, só das repetidas, e moeda por participação.
-- A conversão de repetida em moeda (regras_economia.valor_repetida) sai de cena: a API responde 410 em /api/album/reciclar.
-- Só ADICIONA (compatível com a versão anterior da API rodando durante o deploy). Idempotente.
--  trocas: oferta de troca 1 por 1 da mesma raridade. destinatario_id NULL = mural (qualquer conta apta pode aceitar);
--    aceito_por guarda quem aceitou (no mural é a única forma de saber). A reserva da carta oferecida = linhas 'aberta' não expiradas.
--  índices únicos do razão: cada motivo novo vale uma vez por (usuário, ref), então reenvio ou corrida não paga duas vezes.
--    login_diario ref = dia · streak ref = dia · comentario ref = meme · voto_meme ref = meme · troca ref = id da troca.
--  regras_economia: todos os números da troca e das fontes de moeda ficam na tabela (ajustáveis sem deploy).
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS trocas (
  id              BIGSERIAL PRIMARY KEY,
  proponente_id   BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  destinatario_id BIGINT REFERENCES usuarios(id) ON DELETE CASCADE,       -- NULL = mural de ofertas
  aceito_por      BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,      -- quem concluiu a troca (preenchido ao aceitar)
  carta_oferecida TEXT NOT NULL REFERENCES cartas(id) ON UPDATE CASCADE,
  carta_pedida    TEXT NOT NULL REFERENCES cartas(id) ON UPDATE CASCADE,
  status          TEXT NOT NULL DEFAULT 'aberta' CHECK (status IN ('aberta', 'aceita', 'recusada', 'cancelada', 'expirada')),
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
  expira_em       TIMESTAMPTZ NOT NULL,
  decidido_em     TIMESTAMPTZ,
  CHECK (carta_oferecida <> carta_pedida),
  CHECK (destinatario_id IS NULL OR destinatario_id <> proponente_id),
  CHECK (status <> 'aceita' OR aceito_por IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS trocas_proponente_idx ON trocas (proponente_id, status);
CREATE INDEX IF NOT EXISTS trocas_destinatario_idx ON trocas (destinatario_id, status) WHERE destinatario_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS trocas_abertas_idx ON trocas (expira_em) WHERE status = 'aberta';
CREATE INDEX IF NOT EXISTS trocas_aceitas_idx ON trocas (decidido_em) WHERE status = 'aceita';

CREATE UNIQUE INDEX IF NOT EXISTS movimentos_moeda_unico_participacao_idx ON movimentos_moeda (usuario_id, motivo, ref)
  WHERE motivo IN ('login_diario', 'streak', 'comentario', 'voto_meme', 'troca');
CREATE UNIQUE INDEX IF NOT EXISTS eventos_xp_unico_troca_idx ON eventos_xp (usuario_id, motivo, ref)
  WHERE motivo = 'troca';
-- consultas do teto diário (por motivo e dia)
CREATE INDEX IF NOT EXISTS movimentos_moeda_motivo_idx ON movimentos_moeda (usuario_id, motivo, criado_em DESC);

INSERT INTO regras_economia (chave, valor, descricao) VALUES
  ('troca', '{"ativa":true,"max_por_dia":3,"max_ofertas_abertas":5,"validade_horas":48,"par_por_dia":1,"par_por_semana":3,"conta_min_dias":3,"raridades_bloqueadas":["Mítico"],"xp":5}',
   'Troca de figurinhas: limites (concluídas por dia, ofertas abertas, validade, mesmo par), idade mínima da conta, raridades fora da troca e XP por troca'),
  ('troca_moedas', '{"Comum":2,"Relevante":3,"Raro":5,"Relíquia":8,"Lendário":12}',
   'Moedas que cada lado ganha ao concluir uma troca, pela raridade das cartas (só as trocas dentro do limite diário)'),
  ('moedas_atividade', '{"login_diario":5,"streak_7":15,"streak_30":50,"streak_tolerancia_dias":1,"comentario":2,"comentario_max_dia":3,"comentario_min_caracteres":20,"comentario_espera_horas":12,"voto":1,"voto_max_dia":5}',
   'Moedas por participação: login diário e sequência, comentário (paga depois, se não foi ocultado) e voto (só o primeiro voto do meme), com teto diário'),
  ('reciclar_ativo', 'false',
   'Conversão de repetida em moeda. Desligada de vez: a rota responde 410 e o código foi removido; a chave fica só como marca da decisão')
ON CONFLICT (chave) DO NOTHING;
