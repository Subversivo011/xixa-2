-- 039 · A foto do Discord deixou de ser opção no perfil: o avatar é sempre o gato.
-- Aditiva e idempotente: só desliga usar_foto de quem tinha ligado. Nenhuma coluna é removida
-- (usuarios.usar_foto e contas_oauth.avatar_url ficam, sem uso, para não quebrar versões antigas do app).
SET LOCAL lock_timeout = '5s';

UPDATE usuarios SET usar_foto = false WHERE usar_foto;
