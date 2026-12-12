-- Medalhas (conquistas): a lista fica no código (api/medalhas/catalogo.js); aqui só quem ganhou o quê e quando.
--  ganha_em: quando o servidor viu a pessoa cumprir a regra (retroativo: quem já cumpria ganha no primeiro acesso).
--  vista_em: quando o site mostrou a animação de "nova medalha" (NULL = ainda não viu; aparece na próxima página).
CREATE TABLE IF NOT EXISTS medalhas_usuario (
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  medalha_id  TEXT NOT NULL CHECK (medalha_id ~ '^[a-z0-9-]{2,40}$'),
  ganha_em    TIMESTAMPTZ NOT NULL DEFAULT now(),
  vista_em    TIMESTAMPTZ,
  PRIMARY KEY (usuario_id, medalha_id)
);
CREATE INDEX IF NOT EXISTS medalhas_usuario_nao_vistas_idx ON medalhas_usuario (usuario_id) WHERE vista_em IS NULL;
CREATE INDEX IF NOT EXISTS medalhas_usuario_medalha_idx ON medalhas_usuario (medalha_id);

-- vitrine do perfil: até 3 medalhas que a pessoa escolheu mostrar em destaque (vazio = as mais recentes)
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS medalhas_destaque TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_medalhas_destaque_ck;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_medalhas_destaque_ck CHECK (cardinality(medalhas_destaque) <= 3);
