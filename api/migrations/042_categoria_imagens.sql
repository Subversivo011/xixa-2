-- 042 · A categoria "Fotos" passa a se chamar "Imagens".
-- "Vídeos" e "Imagens" não são categorias de assunto: o site agora as mostra como filtro de formato
-- ("só vídeos / só imagens"), e o nome "Imagens" cobre prints, montagens e fotos.
-- As chaves estrangeiras (memes, meme_categorias, envios) têm ON UPDATE CASCADE: renomear basta.
-- Se "Imagens" já existir (rodada antes), só move o que sobrou em "Fotos" e apaga a antiga. Idempotente.
SET LOCAL lock_timeout = '5s';

UPDATE categorias SET nome = 'Imagens'
 WHERE nome = 'Fotos' AND NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Imagens');

UPDATE memes SET categoria = 'Imagens' WHERE categoria = 'Fotos';
UPDATE envios SET categoria = 'Imagens' WHERE categoria = 'Fotos';
UPDATE meme_categorias SET categoria = 'Imagens' WHERE categoria = 'Fotos'
   AND NOT EXISTS (SELECT 1 FROM meme_categorias x WHERE x.meme_id = meme_categorias.meme_id AND x.categoria = 'Imagens');
DELETE FROM meme_categorias WHERE categoria = 'Fotos';
DELETE FROM categorias WHERE nome = 'Fotos' AND EXISTS (SELECT 1 FROM categorias WHERE nome = 'Imagens');
