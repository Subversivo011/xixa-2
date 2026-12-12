-- Conquistas: a lista fica no código (api/conquistas/catalogo.js); aqui só quem ganhou o quê e quando,
-- e o que o site conta por pessoa (memes assistidos, verbetes lidos, anos visitados, perfis visitados, segredos).
--  ganha_em: quando o servidor viu a pessoa cumprir a regra (retroativo: quem já cumpria ganha no primeiro acesso).
--  vista_em: quando o site mostrou a animação de "conquista desbloqueada" (NULL = ainda não viu).
CREATE TABLE IF NOT EXISTS conquistas_usuario (
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  conquista_id  TEXT NOT NULL CHECK (conquista_id ~ '^[a-z0-9-]{2,40}$'),
  ganha_em      TIMESTAMPTZ NOT NULL DEFAULT now(),
  vista_em      TIMESTAMPTZ,
  PRIMARY KEY (usuario_id, conquista_id)
);
CREATE INDEX IF NOT EXISTS conquistas_usuario_nao_vistas_idx ON conquistas_usuario (usuario_id) WHERE vista_em IS NULL;
CREATE INDEX IF NOT EXISTS conquistas_usuario_conquista_idx ON conquistas_usuario (conquista_id);

-- marcas de exploração (uma por pessoa, tipo e item): conta "quantos diferentes", nunca repete
CREATE TABLE IF NOT EXISTS conquistas_eventos (
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo        TEXT NOT NULL CHECK (tipo IN ('meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami')),
  ref         TEXT NOT NULL CHECK (ref ~ '^[a-z0-9-]{1,80}$'),
  em          TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, tipo, ref)
);

-- vitrine do perfil: até 3 conquistas em destaque (vazio = as mais raras que a pessoa tem)
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS conquistas_destaque TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_conquistas_destaque_ck;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_conquistas_destaque_ck CHECK (cardinality(conquistas_destaque) <= 3);
