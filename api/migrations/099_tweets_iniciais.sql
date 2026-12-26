-- Primeiros tweets do nãotwitter, lidos nos links originais ou nos prints (imagens na pasta tweets/ do site).
-- Meme ou página que não existir neste banco fica só sem a ligação; tweet que já existir não é repetido.
INSERT INTO tweets (post_id, url, modo, usuario, nome, texto, data, precisao, conferido, adulto, nao_oficial, tem_imagem, so_print, foto, print, personalidade_id, memes, lugar_de, imagem, imagem_largura, imagem_altura, citado)
SELECT v.post_id, 'https://x.com/' || v.usuario || '/status/' || v.post_id, v.modo, v.usuario, v.nome, v.texto, v.data::date, v.precisao, v.post_id IS NOT NULL, v.adulto, v.nao_oficial, v.tem_imagem, v.so_print, v.foto, v.print,
       (SELECT id FROM personalidades WHERE id = v.pessoa), ARRAY(SELECT id FROM memes WHERE id = v.meme), (SELECT id FROM memes WHERE id = v.lugar_de), i.caminho, i.largura, i.altura, i.citado::jsonb
  FROM (VALUES
    ('17029418162', 'link', 'neymarjr', 'Neymar Jr', 'Acabo de completar "que famoso você parece?" e meu resultado foi: kesha! Experimente: http://bit.ly/ams3k4', '2010-06-25', 'dia', false, false, false, false, NULL::text, NULL::text, 'neymar', NULL, NULL),
    ('306140591790624768', 'link', 'xuxameneghel', 'Xuxa Meneghel', 'oi gente sou eu xu ....caraca q calor .....affff , vamos beber bastante liquido .', '2013-02-25', 'dia', false, false, false, false, NULL, NULL, 'xuxa', NULL, NULL),
    ('11547815037632512', 'link', 'Anitta', 'Anitta', 'Gennnnnnnteeee, hoje eu fui completamente inútil ao meu país, não fiz NADA o dia inteiro hahaha', '2010-12-05', 'dia', false, false, false, false, NULL, NULL, 'anitta', NULL, NULL),
    ('18886556771', 'link', 'Petkovic10', 'Petkovic Oficial', 'Animo galera tudo vai melhorar depois da copa 2014', '2010-07-19', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('232216254495219712', 'link', 'monicatrintin1', 'monica trintin', 'eu na antena parabolica', '2012-08-05', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('1621527951190679552', 'link', 'lucca', 'lucca', '“ridículo homem que trabalha em necrotério e toca berimbau no horário de almoço”

eu sendo horroroso:', '2023-02-03', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('82984803963650048', 'link', 'neymarjr', 'Neymar Jr', 'To chegando com os refrii rapaziada !!', '2011-06-20', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('15644791043', 'link', 'CoelhoArnaldoC', 'Arnaldo Cezar Coelho', 'Ja estou em um belo hotel , comendo um japones para depois dormir , estou miodo da viagem', '2010-06-07', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('486284339106562048', 'link', 'andrizek', 'André Rizek', 'Coragem, Felipão! O meio-campo da Alemanha não marca muito. Escala o Willian. Deixa os 3 volantes para depois. Joga sem medo. Como Brasil...', '2014-07-07', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('2333152539', 'link', 'Gremio', 'Grêmio FBPA', 'Site americano afirma que Michael Jackson morreu http://bit.ly/EeRHF', '2009-06-25', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('10654613886', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Estou exausta! Vou falar que nao da para explicar a falta de energia que eu estou sentindo!!', '2010-03-18', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('387752398850371584', 'link', 'AriadnaArantes', 'Ariadna Arantes', 'Gente, que história é essa que morri? Tava lavando o cabelo....', '2013-10-08', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('908396468821774336', 'link', 'ladygaga', 'Lady Gaga', 'Brazil, I''m devastated that I''m not well enough 2 come to Rock In Rio. I would do anything 4 u but I have to take care of my body right now.', '2017-09-14', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('311816901137412096', 'link', 'ValescaOficial', 'Valesca Popozuda💋', 'Gente mas e o Vaticano soltando essa fumaça preta todaaaa! olha a Poluição meu povo hahaha Vamos escolher logo esse Papa, e parar de poluir.', '2013-03-13', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('150680853616406529', 'link', 'LucianoHuck', 'Luciano Huck', 'Daqui a pouco posto uma foto do meu peru!!!!!!', '2011-12-24', 'dia', false, false, false, false, NULL, NULL, NULL, 'luciano-hulk-mostrando-o-peru', 'luciano-hulk-mostrando-o-peru'),
    ('173964704476180481', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'dou block torque nao posso dar um soco', '2012-02-26', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('29330087280', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'GENTE..É VERDADE QUE NA LINGUAGEM DA INTERNETE QDO A GENTE ESCREVE EM MAISCULO É PORQUE TA BRAVA?..EU SÓ ESCREVO EM MAISCULA.POQUE SOU MIOPE', '2010-10-31', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('184469113043828736', 'link', 'eususanavieira', 'Susana Vieira', 'O Jonas tem 22 cm de .... E não chega a 2 milímetros de cérebro !!! Puxado Brasil!!!', '2012-03-26', 'dia', false, false, false, false, NULL, NULL, 'susana-vieira', NULL, NULL),
    ('212725130500116480', 'link', 'eususanavieira', 'Susana Vieira', 'Eu nao fiz twitter para falar com artista. Quando quero falar com eles, eu pego o telefone e ligo. Fiz o twitter para falar com vocês!', '2012-06-12', 'dia', false, false, false, false, NULL, NULL, 'susana-vieira', NULL, NULL),
    ('19370237272', 'link', 'neymarjr', 'Neymar Jr', 'Deus é TOP', '2010-07-23', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('265583574126845954', 'link', 'RealTonyRamos', 'Tony Ramos', 'Minha mulher Lidiane perdeu o controle da caminhonete na nossa fazenda e atropelou 15 galinhas. Fizemos um velório para todas.', '2012-11-05', 'dia', false, true, false, false, NULL, NULL, NULL, NULL, NULL),
    ('88425926626521088', 'link', 'realwbonner', 'William Bonner', 'Tuitando escondido com o computador do meu filho.', '2011-07-05', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('19717549674', 'link', 'eikebatista', 'Eike Batista', 'Boa noite para todos amigos! Voces estao com a vida ganha,eu tenho que ralar amanha! Obrigado', '2010-07-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('582413077754195968', 'link', 'MichelTemer', 'Michel Temer', '“O impeachment é impensável, geraria uma crise institucional. Não tem base jurídica e nem política"', '2015-03-30', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('168519087658512384', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'FIQUEI MEIO ATORDOADA COM A NOTICIA..OLHO PRO TECLADO D MEU PC...E NÃO SEI MAIS O Q DIZER...SÓ SENTIR...', '2012-02-12', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('65094688671137792', 'link', 'Latinooficial', 'LATINO', 'Sou grato por Deus ter me dado 1 S2 de OURO! Se eu tivesse estudado tanto, talvez ñ seria qm eu sou hj. Qm sabe 1 professor de português.', '2011-05-02', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('105462641887162369', 'link', 'neymarjr', 'Neymar Jr', 'Cansado.com.br/mortocomfarofa', '2011-08-21', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1829140909172379697', 'link', 'narcisa', 'NARCISA', 'Quanto custa o twitter?', '2024-08-29', 'dia', false, false, false, false, NULL, NULL, 'narcisa', NULL, NULL),
    ('1146243090346336256', 'link', 'realwbonner', 'William Bonner', 'É aquilo que eu sempre digo. 

Boa noite.', '2019-07-02', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('151146154988539904', 'link', 'ivetesangalo', 'Ivete Sangalo', 'O peru tava grande, suculento e saboroso. Ai , Natal tem que ter peru grande!!', '2011-12-26', 'dia', false, false, false, false, NULL, NULL, 'ivete-sangalo', NULL, NULL),
    ('226163419802386432', 'link', 'Marquitodosbt', 'Marquito', 'VAI DORMIR MEU . CADE SEU PAI', '2012-07-20', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('811642539002527744', 'link', 'PVC', 'PVC', 'a   Compartilhar  Mais Especial de Natal Tresloucsdos', '2016-12-21', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('148623097241681920', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'estou cansada, vou dormir! muito frio aqui>
Natal chegando... gostaria que as pessoas boas fossem cada vez mais unidas contra o mal...', '2011-12-19', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('892740627980529665', 'link', 'otempo', 'O TEMPO', 'Cazares classifica filme sobre a vida de Jesus como ''pika''
 otempo.com.br/superfc/cazare…', '2017-08-02', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('811294094496595969', 'link', 'VascodaGama', 'Vasco da Gama', 'Presidente Eurico Miranda: "A torcida vascaína receberá um presente antes do Natal".', '2016-12-20', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1829394077801972075', 'link', 'Raquelbritooofc', 'Raquel Brito', 'Quem tem ansiedade é foda demais❤️❤️❤️', '2024-08-30', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('661664632', 'link', 'g1', 'g1', 'Lula pede', '2008-01-31', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1158039168', 'link', 'g1', 'g1', 'Mãe de quadrigêmeos chama almoço de', '2009-01-29', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('768903771', 'link', 'g1', 'g1', 'Japonesa dos seios', '2008-03-09', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1030591080', 'link', 'g1', 'g1', 'Homem que usava as próprias nádegas como', '2008-11-30', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1061621669', 'link', 'g1', 'g1', 'Casal de pingüins gays é', '2008-12-16', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('810872979', 'link', 'g1', 'g1', 'Sutiã', '2008-05-14', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('901564653', 'link', 'g1', 'g1', 'Obama dá', '2008-08-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1182574223', 'link', 'g1', 'g1', 'Pererecas ajudam a achar', '2009-02-06', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('462333712', 'link', 'g1', 'g1', 'Mulheres dão menos', '2007-12-02', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('109253263936851969', 'link', 'EdMotta', 'Ed Motta', '@AnderssonVieira Mas eu respeito muito a rapaziada do Pagode. Eu não respeito indie barbudinho de camisa xadrez rsrs. Abração!', '2011-09-01', 'dia', false, false, false, false, NULL, NULL, 'ed-motta', NULL, NULL),
    ('17095525379', 'link', 'neymarjr', 'Neymar Jr', 'Só tuitada Violenta !', '2010-06-26', 'dia', false, false, false, false, NULL, NULL, 'neymar', 'tweets-do-neymar-never-gonna-give-you-up', NULL),
    ('21369080449', 'link', 'RomarioOnze', 'Romário', 'E esse frio, bom pra fazer a...................!!!!!!!!!!!!!', '2010-08-17', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('464166347887640576', 'link', 'neymarjr', 'Neymar Jr', '@birigdjow agora só falta virar #CraqueDaClaro e ganhar o carro. Cadastre-se e concorra claro.tl/1nizmxj', '2014-05-07', 'dia', false, false, true, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1574251508987793408', 'link', 'FloraMatos', 'FLOWRA FM (4) NAS RUAS Flora Matos', 'Jesus tbm foi tirado de louco. Lembra?', '2022-09-26', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1246316440283742209', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'Quem achar ele lindo bate uma!!!!👏👏👏👏👏🏃‍♀️🏃‍♀️🏃‍♀️🏃‍♀️🏃‍♀️', '2020-04-04', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('10036541359', 'link', 'narcisa', 'NARCISA', 'ouvindo claudinho e buceta e fazendo as coreografias', '2010-03-05', 'dia', false, false, false, false, NULL, NULL, 'narcisa', NULL, NULL),
    ('1012052267367845888', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Boraaaaaa dia de enfiar ou tomar', '2018-06-27', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('2066910356681711893', 'link', 'mauriciojornal_', 'Maurício Mendes', 'URGENTE:

Ancelotti disse a Endrick que ele será TITULAR contra o Haiti.

Com isso, o trio de ataque do Brasil deve ser formado por Vini Jr, Raphinha e Ancelotti.', '2026-06-16', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('1851023004496789695', 'link', 'vinijr', 'Vini Jr.', 'Eu farei 10x se for preciso. Eles não estão preparados.', '2024-10-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('10586334897', 'link', 'Dolly_Guarana', 'Dolly_Guarana', 'Dolly é BRASIL na Copa do Mundo. 100% Brasil. Acompanhem os jogos tomando Dolly.', '2010-03-16', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('21802612206', 'link', 'neymarjr', 'Neymar Jr', 'Triste e Carente de Carinho..Sinto aqui no peito um Vazio em Mim .....', '2010-08-22', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1700358930705039572', 'link', 'andrehernan', 'André Hernan', 'Posso falar uma parada? Ancelloti, cumpra seu contrato! A seleção já tem treinador! Obrigado! 🤙🏻', '2023-09-09', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('41710844999892992', 'link', 'CoelhoArnaldoC', 'Arnaldo Cezar Coelho', 'Peru molhado', '2011-02-27', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('35141394670694400', 'link', 'neymarjr', 'Neymar Jr', 'Ai galera tomem cuidado que tem um "orkut do bob sponja" se passando por mim ... Eu não tenho orkut !', '2011-02-08', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('22040168026341376', 'link', 'gabigol', 'Gabriel B.', 'MSN - gabigol_matador@hotmail.com', '2011-01-03', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('107883312453922817', 'link', 'Cuzudo', 'Phelippe garcia', 'Como faço p mudar esse nome d cuzudo?', '2011-08-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('85773681237827585', 'link', 'ahickmann', 'Ana Hickmann', 'Que piada sem graça! "O único que morreu e ressuscitou no mesmo dia em poucas horas: Amin Khader" http://twitpic.com/5i85uu', '2011-06-28', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('1012045480350666753', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Enfia q CABE MUITOOO MAIS 🦄🦄🦄', '2018-06-27', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('10576299970', 'link', 'Dolly_Guarana', 'Dolly_Guarana', 'pessoal, muito obrigada pelos elogios. aos que estão criticando, vocês ainda vão provar o nosso sabor.', '2010-03-16', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('25131008761', 'link', 'jornalhoje', 'Jornal Hoje', 'Vc deixaria o corte do seu cabelo nesse estilo: andrógeno? riso. Evaristo.', '2010-09-21', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('19556682218', 'link', 'zcloficial', 'ZezéDiCamargoeLuciano', 'O Cú do Morto 

Numa faculdade de medicina o professor diz:
Os médicos têm que aprender duas coisas importantes:', '2010-07-26', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('494954090666147840', 'link', 'frioanal', 'frio anal', 'frio anal', '2014-07-31', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('55295536663756800', 'link', '10neto', 'Craque Neto', 'Acabei de saber que o Ronaldo esta trazendo o Seedorf para o Corinthians.', '2011-04-05', 'dia', false, false, false, false, NULL, NULL, 'craque-neto', NULL, NULL),
    ('162383064645902336', 'link', 'fbbreal', 'Fatima Bernardes', 'Que delícia ter filhos e amigos adolescentes.', '2012-01-26', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('1342622242329526277', 'link', 'BezerroZs', 'Bezerro Profissional 1️⃣4️⃣K', 'O ativo babaca chamou vários passivos e o 1o que chegou no local dele entrou. O resto ele deixou na chuva. Não sejam babacas a esse ponto, sério', '2020-12-25', 'dia', true, false, false, false, NULL, NULL, NULL, 'o-ativo-babaca-do-natal', 'o-ativo-babaca-do-natal'),
    ('1144743148301762560', 'link', 'PSG_inside', 'Paris Saint-Germain', 'Vasco', '2019-06-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1157828381603504131', 'link', 'eikebatista', 'Eike Batista', 'DESDE QUANDO ISSO É  TABU!!! ACORDA!', '2019-08-03', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    (NULL, 'print', 'dinhoouropreto', 'Dinho Ouro Preto', 'falta uma banda q una todas as tribos.Como foi o Norvana', '2013-04-02', 'dia', false, false, false, false, 'tweets/foto-dinhoouropreto.webp', 'tweets/print-norvana.webp', NULL, NULL, NULL),
    (NULL, 'print', 'ahickmann', 'Ana Hickmann', 'Eu estou de férias, mas meus advogados NÃO!', '2012-01-06', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', 'tweets/print-advogados-nao.webp', NULL, NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Nossa amizade nunca mais foi a mesma depois q vc tentou me matar', '2012-08-30', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', 'tweets/print-nossa-amizade.webp', 'rita-lee', NULL, NULL),
    (NULL, 'print', 'angbismarchi', 'Ângela Bismarchi', 'Não gosto muito de calor e nem de frio. 0º grau pra mim tá perfeito.', '2013-03-21', 'dia', false, false, false, false, 'tweets/foto-angbismarchi.webp', 'tweets/print-zero-grau.webp', NULL, NULL, NULL),
    (NULL, 'print', 'ECJuventude', 'E.C. Juventude', '@Marcelodedois: Isso não pode ser um campo de série A do campeonato Brasileiro
@ECJuventude: Da neblina tu não reclama né?
@Marcelodedois: Hahahahhahahhah', '2021-06-27', 'dia', false, false, false, true, 'tweets/foto-ecjuventude.webp', 'tweets/print-da-neblina.webp', NULL, NULL, NULL),
    (NULL, 'print', 'NetflixBrasil', 'netflixbrasil', '@FlavioBolsonaro: Se a esquerda está apavorada com a série “Mecanismo”, imagina se eles soubessem que a @NetflixBrasil poderia estar interessada em fazer uma série sobre Bolsonaro.
@NetflixBrasil: Você está louca, querida.', '2018-03-27', 'dia', false, false, false, true, 'tweets/foto-netflixbrasil.webp', 'tweets/print-voce-esta-louca-querida.webp', NULL, NULL, NULL),
    (NULL, 'print', 'Alex10', 'alex', '@denilson: falou tudo irmao... vc sempre foi um cara cabeça kkk
@Alex10: Assunto sério, irmão! Faleceu um dos grandes do clube...', '2019-04-11', 'mes', false, false, false, true, 'tweets/foto-alex10.webp', 'tweets/print-assunto-serio-irmao.webp', NULL, NULL, NULL),
    ('1284572820534464512', 'print', 'jorgenicola', 'Jorge Nicola', '@jorgenicola: Marcos Braz está embarcando para Portugal, onde se encontrará com Giuliano Bertolucci e com o técnico português escolhido pelo Flamengo para substituir Jorge Jesus
@marcosbrazrio: Estou no RJ .
@jorgenicola: Vai amanhã?', '2020-07-18', 'dia', false, false, false, true, 'tweets/foto-jorgenicola.webp', 'tweets/print-vai-amanha.webp', NULL, NULL, NULL),
    ('42402401298296832', 'print', 'lyotomachidafw', 'Lyoto Machida', '@Mattheus7: @lyotomachidafw Fala parceiro,sou um grane fã seu,sou filho do bebeto eele falou pra falar contigo que te acompanha mt tbm,abs !
@lyotomachidafw: @Mattheus7 Matheus, desculpa, mas Bebeto da onde? Da academia? Abracos!', '2011-02-28', 'dia', false, false, false, true, 'tweets/foto-lyotomachidafw.webp', 'tweets/print-bebeto-da-onde.webp', NULL, NULL, NULL),
    (NULL, 'print', 'ddemisns', 'matheus', '@hitchhikwer: socorro eu não sabia que a demi tinha tanto furo na orelha assim
@stopdxworld: pode ser de pressão
@ddemisns: que depressão o que more ela já superou isso', '2018-01-01', 'ano', false, false, false, true, 'tweets/foto-ddemisns.webp', 'tweets/print-demi-de-pressao.webp', NULL, NULL, NULL)
  ) AS v (post_id, modo, usuario, nome, texto, data, precisao, adulto, nao_oficial, tem_imagem, so_print, foto, print, pessoa, meme, lugar_de)
  -- imagem que veio no tweet e o tweet que ele comenta
  LEFT JOIN (VALUES
    ('232216254495219712', 'tweets/imagem-antena.webp', 1050, 1400, NULL),
    ('162383064645902336', 'tweets/imagem-fatima.webp', 1200, 900, NULL),
    ('1246316440283742209', 'tweets/imagem-roberta.webp', 767, 1144, NULL),
    ('464166347887640576', 'tweets/imagem-claro.webp', 1200, 1200, NULL),
    ('892740627980529665', 'tweets/imagem-cazares.webp', 626, 789, NULL),
    ('1157828381603504131', NULL, NULL, NULL, '{"nome": "爪卂ㄥ丨乙乇 ❁", "usuario": "estevaomalize", "texto": "Eike hentai é desenho japonês porno"}')
  ) AS i (post_id, caminho, largura, altura, citado) ON i.post_id = v.post_id
ON CONFLICT DO NOTHING;

-- as outras categorias de cada um, além de Tweets (chave: o número do post ou, sem link, o print). Não mexe no que a equipe já corrigiu
UPDATE tweets t SET categorias = v.categorias
  FROM (VALUES
    ('tweets/print-assunto-serio-irmao.webp', ARRAY['Esportes']),
    ('85773681237827585', ARRAY['TV']),
    ('tweets/print-advogados-nao.webp', ARRAY['TV']),
    ('1700358930705039572', ARRAY['Esportes']),
    ('486284339106562048', ARRAY['Esportes']),
    ('11547815037632512', ARRAY['Música']),
    ('387752398850371584', ARRAY['TV']),
    ('15644791043', ARRAY['Esportes']),
    ('41710844999892992', ARRAY['Esportes']),
    ('1342622242329526277', ARRAY['LGBTQIAPN+']),
    ('55295536663756800', ARRAY['Esportes']),
    ('tweets/print-norvana.webp', ARRAY['Música']),
    ('10576299970', ARRAY['Zoeira']),
    ('10586334897', ARRAY['Zoeira']),
    ('tweets/print-da-neblina.webp', ARRAY['Esportes']),
    ('109253263936851969', ARRAY['Música']),
    ('162383064645902336', ARRAY['TV']),
    ('1574251508987793408', ARRAY['Música']),
    ('494954090666147840', ARRAY['Zoeira']),
    ('462333712', ARRAY['Zoeira']),
    ('661664632', ARRAY['Zoeira', 'Política']),
    ('768903771', ARRAY['Zoeira']),
    ('810872979', ARRAY['Zoeira']),
    ('901564653', ARRAY['Zoeira', 'Política']),
    ('1030591080', ARRAY['Zoeira']),
    ('1061621669', ARRAY['Zoeira', 'LGBTQIAPN+']),
    ('1158039168', ARRAY['Zoeira']),
    ('1182574223', ARRAY['Zoeira']),
    ('22040168026341376', ARRAY['Esportes']),
    ('2333152539', ARRAY['Esportes', 'Música']),
    ('151146154988539904', ARRAY['Música']),
    ('1284572820534464512', ARRAY['Esportes']),
    ('25131008761', ARRAY['TV']),
    ('908396468821774336', ARRAY['Música']),
    ('65094688671137792', ARRAY['Música']),
    ('1621527951190679552', ARRAY['Zoeira']),
    ('10654613886', ARRAY['TV']),
    ('148623097241681920', ARRAY['TV']),
    ('173964704476180481', ARRAY['TV']),
    ('1012045480350666753', ARRAY['TV']),
    ('1012052267367845888', ARRAY['TV']),
    ('150680853616406529', ARRAY['TV']),
    ('42402401298296832', ARRAY['Esportes']),
    ('226163419802386432', ARRAY['TV']),
    ('tweets/print-demi-de-pressao.webp', ARRAY['Música']),
    ('2066910356681711893', ARRAY['Esportes']),
    ('582413077754195968', ARRAY['Política']),
    ('232216254495219712', ARRAY['Zoeira']),
    ('10036541359', ARRAY['TV']),
    ('1829140909172379697', ARRAY['TV']),
    ('tweets/print-voce-esta-louca-querida.webp', ARRAY['TV', 'Política']),
    ('17029418162', ARRAY['Esportes']),
    ('17095525379', ARRAY['Esportes']),
    ('19370237272', ARRAY['Esportes']),
    ('21802612206', ARRAY['Esportes']),
    ('35141394670694400', ARRAY['Esportes']),
    ('82984803963650048', ARRAY['Esportes']),
    ('105462641887162369', ARRAY['Esportes']),
    ('464166347887640576', ARRAY['Esportes']),
    ('892740627980529665', ARRAY['Esportes']),
    ('1144743148301762560', ARRAY['Esportes']),
    ('18886556771', ARRAY['Esportes']),
    ('107883312453922817', ARRAY['Zoeira']),
    ('811642539002527744', ARRAY['Esportes']),
    ('1829394077801972075', ARRAY['TV']),
    ('tweets/print-nossa-amizade.webp', ARRAY['Música']),
    ('29330087280', ARRAY['Música']),
    ('168519087658512384', ARRAY['Música']),
    ('1246316440283742209', ARRAY['Música']),
    ('21369080449', ARRAY['Esportes']),
    ('184469113043828736', ARRAY['TV']),
    ('212725130500116480', ARRAY['TV']),
    ('265583574126845954', ARRAY['Zoeira']),
    ('311816901137412096', ARRAY['Música']),
    ('811294094496595969', ARRAY['Esportes']),
    ('1851023004496789695', ARRAY['Esportes']),
    ('88425926626521088', ARRAY['TV']),
    ('1146243090346336256', ARRAY['TV']),
    ('306140591790624768', ARRAY['TV']),
    ('19556682218', ARRAY['Música']),
    ('tweets/print-zero-grau.webp', ARRAY['TV'])
  ) AS v (chave, categorias)
 WHERE v.chave IN (t.post_id, t.print) AND t.categorias = '{}';
