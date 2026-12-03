-- 045 · Perfil: vitrine de trocas e novos visuais.
--  usuarios.mostrar_trocas: a pessoa escolhe mostrar no perfil as repetidas que ela pode trocar (padrão: não mostra).
--    A lista é montada no servidor com as mesmas regras da troca (só excedente: quantidade - 1 - reservada em oferta aberta;
--    raridades bloqueadas ficam de fora).
--  perfil_layout: entram 'batepapo' (sala de bate-papo, 2000), 'winamp' (2002), 'kazaa' (2003) e 'youtube' (a era dos youtubers),
--    as redes da linha do tempo que ainda não tinham perfil. Kwai e Bluesky continuam de fora (decisão da 018).
-- Só ADICIONA (compatível com a versão anterior da API durante o deploy). Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS mostrar_trocas BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_perfil_layout_ck;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_perfil_layout_ck CHECK (perfil_layout IN ('homepage', 'icq', 'orkut', 'fotolog', 'msn', 'twitter', 'facebook', 'ask', 'whatsapp', 'vine', 'snapchat', 'instagram', 'tiktok', 'batepapo', 'winamp', 'kazaa', 'youtube'));
