-- Cores dos pacotes na loja: o Pacote Clássico fica azul (a mesma cara do pacote que se ganha todo dia)
-- e o Pacote da Coleção fica no vinho/vermelho que era do Clássico. Só troca se ninguém mudou a cor no painel.
UPDATE pacotes_tipo SET gradiente = 'linear-gradient(160deg,#25aae3,#0b4f6e)'
 WHERE id = 'classico' AND gradiente = 'linear-gradient(160deg,#8a1d5a,#2a0618)';
UPDATE pacotes_tipo SET gradiente = 'linear-gradient(160deg,#8a1d5a,#2a0618)'
 WHERE id = 'colecao' AND gradiente = 'linear-gradient(160deg,#1d6e5a,#06241d)';
