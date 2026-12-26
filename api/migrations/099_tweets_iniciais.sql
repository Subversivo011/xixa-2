-- Primeiros tweets do nãotwitter, conferidos nos links originais. Meme ou página que não existir neste banco fica só sem a ligação.
INSERT INTO tweets (post_id, url, modo, usuario, nome, texto, data, conferido, adulto, personalidade_id, memes, lugar_de)
SELECT v.post_id, 'https://x.com/' || v.usuario || '/status/' || v.post_id, 'link', v.usuario, v.nome, v.texto, v.data::date, true, v.adulto,
       (SELECT id FROM personalidades WHERE id = v.pessoa), ARRAY(SELECT id FROM memes WHERE id = ANY(v.memes)), (SELECT id FROM memes WHERE id = v.lugar_de)
  FROM (VALUES
    ('17029418162', 'neymarjr', 'Neymar Jr', 'Acabo de completar "que famoso você parece?" e meu resultado foi: kesha! Experimente: http://bit.ly/ams3k4', '2010-06-25', false, 'neymar', ARRAY[]::text[], NULL),
    ('1342622242329526277', 'BezerroZs', 'Bezerro Profissional 1️⃣4️⃣K', 'O ativo babaca chamou vários passivos e o 1o que chegou no local dele entrou. O resto ele deixou na chuva. Não sejam babacas a esse ponto, sério', '2020-12-25', true, NULL, ARRAY['o-ativo-babaca-do-natal'], 'o-ativo-babaca-do-natal')
  ) AS v (post_id, usuario, nome, texto, data, adulto, pessoa, memes, lugar_de)
ON CONFLICT DO NOTHING;
