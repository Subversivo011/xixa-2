// Nomes antigos de categoria que ainda chegam de clientes, scripts e agentes (MCP) e valem como o nome novo.
// 042: "Fotos" virou "Imagens". Mantém quem ainda manda "Fotos" funcionando em vez de dar erro ou lista vazia.
export const ALIAS_CATEGORIA = { fotos: 'Imagens' };

/** Nome canônico da categoria (sem mexer em quem já usa o nome atual). */
export const categoriaCanonica = (nome) => {
  if (typeof nome !== 'string') return nome;
  const t = nome.trim();
  return ALIAS_CATEGORIA[t.toLowerCase()] || t;
};
