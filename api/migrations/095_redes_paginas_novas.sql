-- 095 · Memepédia: redes sociais oficiais das páginas criadas no painel depois da 089 (pessoas e programas), pesquisadas em dezembro de 2026.
-- Só acrescenta a rede que a página ainda não tem: o que a equipe já cadastrou fica, na mesma ordem. Página que não existe ou que é de personagem é pulada.
-- Sem perfil oficial confirmado, ficou de fora: Faustão, Manhã Gazeta e os programas que já saíram do ar.
UPDATE personalidades p SET redes = p.redes || n.redes
  FROM (
    SELECT q.id, jsonb_agg(r.x ORDER BY r.ordem) AS redes
      FROM (VALUES
  ('karol-conka', '[{"rede":"youtube","url":"https://www.youtube.com/@karolconka"},{"rede":"x","url":"https://x.com/Karolconka"},{"rede":"facebook","url":"https://www.facebook.com/karolconka"}]'),
  ('malevola', '[{"rede":"instagram","url":"https://www.instagram.com/malevolazxoficial_/"},{"rede":"instagram","url":"https://www.instagram.com/malevolazx/"},{"rede":"tiktok","url":"https://www.tiktok.com/@malevolazx"},{"rede":"x","url":"https://x.com/maleficaalves"}]'),
  ('gaga-de-ilheus', '[{"rede":"instagram","url":"https://www.instagram.com/gaguinhadeilheus/"},{"rede":"tiktok","url":"https://www.tiktok.com/@gagadeilheus"}]'),
  ('a-fazenda', '[{"rede":"instagram","url":"https://www.instagram.com/afazendarecord/"},{"rede":"youtube","url":"https://www.youtube.com/@afazenda"},{"rede":"tiktok","url":"https://www.tiktok.com/@afazendarecord"},{"rede":"x","url":"https://x.com/afazendarecord"},{"rede":"facebook","url":"https://www.facebook.com/AFazendaRecord/"},{"rede":"threads","url":"https://www.threads.net/@afazendarecord"},{"rede":"kwai","url":"https://www.kwai.com/@afazendarecord"}]'),
  ('bem-estar', '[{"rede":"instagram","url":"https://www.instagram.com/bemestar/"},{"rede":"x","url":"https://x.com/bemestar"}]'),
  ('chaves', '[{"rede":"facebook","url":"https://www.facebook.com/ElChavodelOchoOficial/"},{"rede":"x","url":"https://x.com/ChavodelOcho_Of"}]'),
  ('cidade-alerta', '[{"rede":"youtube","url":"https://www.youtube.com/@CidadeAlertaRecord"},{"rede":"instagram","url":"https://www.instagram.com/cidadealerta/"},{"rede":"x","url":"https://x.com/cidadealerta"},{"rede":"facebook","url":"https://www.facebook.com/CidadeAlertaRecord"}]'),
  ('domingo-espetacular', '[{"rede":"youtube","url":"https://www.youtube.com/@domingoespetacular"},{"rede":"instagram","url":"https://www.instagram.com/domingoespetacular/"}]'),
  ('mais-voce', '[{"rede":"facebook","url":"https://www.facebook.com/MaisVoce"}]'),
  ('profissao-reporter', '[{"rede":"instagram","url":"https://www.instagram.com/profissaoreporter/"},{"rede":"x","url":"https://x.com/profreporter"}]'),
  ('super-pop', '[{"rede":"instagram","url":"https://www.instagram.com/oficialsuperpop/"},{"rede":"x","url":"https://x.com/oficialsuperpop"},{"rede":"facebook","url":"https://www.facebook.com/superpopoficial/"}]'),
  ('tv-fama', '[{"rede":"instagram","url":"https://www.instagram.com/tvfamaoficial/"},{"rede":"tiktok","url":"https://www.tiktok.com/@tvfama"},{"rede":"x","url":"https://x.com/TVFamaOficial"}]')
      ) AS v (id, redes)
      JOIN personalidades q ON q.id = v.id AND q.tipo <> 'personagem'
      CROSS JOIN LATERAL jsonb_array_elements(v.redes::jsonb) WITH ORDINALITY AS r (x, ordem)
     WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(q.redes) AS t WHERE t ->> 'rede' = r.x ->> 'rede')
     GROUP BY q.id
  ) AS n
 WHERE p.id = n.id;
