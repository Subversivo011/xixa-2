# Lacunas do painel /seppzone/ (auditoria front x back)

Rotas admin/mod revisadas: todas têm tela ou ação no painel, exceto o que está listado abaixo.

Feito neste PR:
- Contribuidores (antigo /dashboard): contadores e distribuições (área, experiência, horas, cadastros por dia) em Comunidade > Contribuidores. Lista, busca, CSV e exclusão (LGPD) já existiam.
- Aviso quando a lista bate o teto do servidor (1000 itens; 5000 em contribuidores).

Lacunas que ficam (não implementadas):

| Lacuna | Rota | Esforço |
|---|---|---|
| Paginação/busca no servidor em feedback, comentários, links, memepédia (hoje só LIMIT 1000 mais recentes) | GET /api/admin/{feedback,comentarios,links}, /api/admin/memepedia | médio: cursor no backend + "carregar mais" |
| Contribuidores: marcar status (contatado/ativo) e nota interna; não há coluna para isso | novo PATCH /api/admin/contribuidores/:id + migração | médio |
| Excluir/editar categorias (só criar) | POST /api/admin/categorias | pequeno/médio (backend novo) |
| Exclusão em lote (feedback, comentários) | DELETE /api/admin/... | pequeno |
| Gestão de memes removidos (restaurar) e histórico de edições de meme | GET/PATCH /api/admin/memes/:id | médio |
| Log: exportar CSV | GET /api/admin/log | pequeno |
| Teste automatizado de mobile 360px para Comunidade com resumo aberto | tests/front-admin-comunidade | pequeno |
