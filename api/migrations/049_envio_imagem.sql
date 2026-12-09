-- Envio de meme por imagem (além de vídeo): a imagem já otimizada fica no armazenamento (midias/envio-*.webp) e,
-- se aprovado, vira um meme do tipo foto com a mídia e a fonte (crédito).
ALTER TABLE envios ADD COLUMN IF NOT EXISTS tipo TEXT NOT NULL DEFAULT 'video' CHECK (tipo IN ('video', 'imagem'));
ALTER TABLE envios ADD COLUMN IF NOT EXISTS imagem TEXT;          -- caminho no armazenamento (midias/envio-xxxx.webp)
ALTER TABLE envios ADD COLUMN IF NOT EXISTS imagem_largura INT;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS imagem_altura INT;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS credito_por TEXT;     -- fonte da imagem: quem
ALTER TABLE envios ADD COLUMN IF NOT EXISTS credito_url TEXT;     -- fonte da imagem: link
