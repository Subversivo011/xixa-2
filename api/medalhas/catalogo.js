// Catálogo das medalhas (conquistas). Cada uma tem nome de meme do acervo e uma regra sobre as métricas
// que o servidor já registra (ver servico.js). Nada aqui depende do navegador: não dá para trapacear pelo cliente.
//  nivel: bronze | prata | ouro | lenda (cor da fita e da moeda; lenda = secretas difíceis)
//  grupo: álbum | trocas | comunidade | frequência | secretas
//  meme: id do verbete da Memepédia que deu nome à medalha (o site leva até ele)
//  secreta: até ganhar, aparece como "???" (nome, descrição e emoji escondidos)
// Para criar medalha nova: acrescente aqui (id estável, nunca reaproveite id) e, se precisar, uma métrica em servico.js.
export const NIVEIS = ['bronze', 'prata', 'ouro', 'lenda'];
export const GRUPOS = ['álbum', 'trocas', 'comunidade', 'frequência', 'secretas'];

export const MEDALHAS = [
  // ---- álbum ----
  { id: 'primeiro-pacote', nome: 'Para a Nossa Alegria', desc: 'Abriu o primeiro pacote de figurinhas.', emoji: '🎁', nivel: 'bronze', grupo: 'álbum', meme: 'para-nossa-alegria', regra: (m) => m.pacotes >= 1 },
  { id: 'pacotes-25', nome: 'Tá Pegando Fogo, Bicho!', desc: 'Abriu 25 pacotes de figurinhas.', emoji: '🔥', nivel: 'prata', grupo: 'álbum', meme: 'faustao-churrasqueira', regra: (m) => m.pacotes >= 25 },
  { id: 'pacotes-100', nome: 'Vai Ganhar. Vai Perder.', desc: 'Abriu 100 pacotes de figurinhas.', emoji: '🎰', nivel: 'ouro', grupo: 'álbum', meme: 'vai-ganhar-vai-perder', regra: (m) => m.pacotes >= 100 },
  { id: 'figurinhas-50', nome: 'Birl!', desc: 'Juntou 50 figurinhas diferentes.', emoji: '💪', nivel: 'bronze', grupo: 'álbum', meme: 'bambam-birl', regra: (m) => m.distintas >= 50 },
  { id: 'figurinhas-150', nome: 'Aqui Tem Coragem!', desc: 'Juntou 150 figurinhas diferentes.', emoji: '🤠', nivel: 'prata', grupo: 'álbum', meme: 'serjao-berranteiro', regra: (m) => m.distintas >= 150 },
  { id: 'colecao-1', nome: 'Acertou, Mizerávi!', desc: 'Completou a primeira coleção do álbum.', emoji: '🎯', nivel: 'prata', grupo: 'álbum', meme: 'acertou-mizeravi', regra: (m) => m.colecoes >= 1 },
  { id: 'colecao-4', nome: 'É Tetra!', desc: 'Completou 4 coleções do álbum.', emoji: '🏆', nivel: 'ouro', grupo: 'álbum', meme: 'galvao-e-tetra', regra: (m) => m.colecoes >= 4 },
  { id: 'lendaria', nome: 'Uepa!', desc: 'Tirou a primeira figurinha Lendária.', emoji: '✨', nivel: 'prata', grupo: 'álbum', meme: 'ratinho-uepa', regra: (m) => m.lendaria },
  { id: 'mitica', nome: 'Olha Ela!', desc: 'Tirou a primeira figurinha Mítica.', emoji: '🦄', nivel: 'ouro', grupo: 'álbum', meme: 'olha-ela-ana-paula', regra: (m) => m.mitica },
  { id: 'moedas-1000', nome: 'Sou Rica!', desc: 'Teve 1.000 moedas guardadas ao mesmo tempo.', emoji: '💰', nivel: 'prata', grupo: 'álbum', meme: 'sou-rica-norma', regra: (m) => m.moedas >= 1000 },
  // ---- trocas ----
  { id: 'troca-1', nome: 'Quer Pagar Quanto?', desc: 'Fez a primeira troca de figurinhas.', emoji: '🤝', nivel: 'bronze', grupo: 'trocas', meme: 'casas-bahia-quer-pagar-quanto', regra: (m) => m.trocas >= 1 },
  { id: 'trocas-10', nome: 'Receba!', desc: 'Fez 10 trocas de figurinhas.', emoji: '📦', nivel: 'prata', grupo: 'trocas', meme: 'luva-de-pedreiro-receba', regra: (m) => m.trocas >= 10 },
  { id: 'trocas-50', nome: 'Cê É o Bichão Mesmo', desc: 'Fez 50 trocas de figurinhas.', emoji: '😎', nivel: 'ouro', grupo: 'trocas', meme: 'ce-e-o-bichao', regra: (m) => m.trocas >= 50 },
  // ---- comunidade ----
  { id: 'envio-aprovado', nome: 'Vocês Vão Ter Que Me Engolir', desc: 'Enviou um meme que entrou para o acervo.', emoji: '📼', nivel: 'ouro', grupo: 'comunidade', meme: 'zagallo-vao-ter-que-me-engolir', regra: (m) => m.envios >= 1 },
  { id: 'link-aprovado', nome: 'Sônia, Você Tá no YouTube!', desc: 'Sugeriu um link de vídeo que foi aprovado.', emoji: '📺', nivel: 'prata', grupo: 'comunidade', meme: 'sonia-no-youtube', regra: (m) => m.links >= 1 },
  { id: 'memepedia-1', nome: 'Raciocínio Racional', desc: 'Teve o primeiro texto publicado na Memepédia.', emoji: '📖', nivel: 'prata', grupo: 'comunidade', meme: 'raciocinio-racional', regra: (m) => m.memepedia >= 1 },
  { id: 'memepedia-25', nome: 'Charles Henriquepédia', desc: 'Teve 25 textos publicados na Memepédia.', emoji: '🎓', nivel: 'ouro', grupo: 'comunidade', meme: 'charles-henriquepedia', regra: (m) => m.memepedia >= 25 },
  { id: 'recados-10', nome: 'Alô, Alô, Graças a Deus!', desc: 'Deixou 10 recados em perfis de outras pessoas.', emoji: '📣', nivel: 'bronze', grupo: 'comunidade', meme: 'ines-brasil', regra: (m) => m.recados >= 10 },
  { id: 'publicou', nome: 'Meu Nome É Júlia!', desc: 'Compartilhou uma figurinha no próprio perfil.', emoji: '📸', nivel: 'bronze', grupo: 'comunidade', meme: 'meu-nome-e-julia', regra: (m) => m.publicacoes >= 1 },
  { id: 'comentarios-10', nome: 'Meça Suas Palavras, Parça!', desc: 'Fez 10 comentários nos memes.', emoji: '💬', nivel: 'bronze', grupo: 'comunidade', meme: 'mc-brinquedo-meca-suas-palavras', regra: (m) => m.comentarios >= 10 },
  // ---- frequência ----
  { id: 'sequencia-7', nome: 'Tô Triste Não, Tô Feliz!', desc: 'Entrou no site 7 dias seguidos.', emoji: '📅', nivel: 'bronze', grupo: 'frequência', meme: 'to-triste-nao-to-feliz', regra: (m) => m.sequencia >= 7 },
  { id: 'sequencia-30', nome: 'Vai, Filhão!', desc: 'Entrou no site 30 dias seguidos.', emoji: '🏃', nivel: 'ouro', grupo: 'frequência', meme: 'vai-filhao', regra: (m) => m.sequencia >= 30 },
  { id: 'visitas-100', nome: 'Não É Feitiçaria, É Tecnologia', desc: 'Visitou o museu em 100 dias diferentes.', emoji: '🔮', nivel: 'ouro', grupo: 'frequência', meme: 'nao-e-feiticaria-e-tecnologia', regra: (m) => m.dias >= 100 },
  // ---- secretas ----
  { id: 'jujubas-10', nome: 'Cadê o Chinelo?', desc: 'Achou a jujuba escondida 10 vezes.', emoji: '🍬', nivel: 'prata', grupo: 'secretas', meme: 'cade-o-chinelo', secreta: true, regra: (m) => m.jujubas >= 10 },
  { id: 'madrugada', nome: 'Que Viagem É Essa, Véi?', desc: 'Começou o dia no museu entre meia-noite e 5 da manhã.', emoji: '🌙', nivel: 'prata', grupo: 'secretas', meme: 'que-viagem-e-essa-vei', secreta: true, regra: (m) => m.madrugada },
  { id: 'todas-raridades', nome: 'Eu Vou Matar o Picomon', desc: 'Tem ao mesmo tempo figurinhas das 6 raridades.', emoji: '🐉', nivel: 'lenda', grupo: 'secretas', meme: 'eu-vou-matar-o-pokemon', secreta: true, regra: (m) => m.raridades >= 6 }
];

export const POR_ID = new Map(MEDALHAS.map((x) => [x.id, x]));
