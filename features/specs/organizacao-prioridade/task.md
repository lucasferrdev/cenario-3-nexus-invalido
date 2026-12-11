# Tasks — organizacao-prioridade

## Pendente

## Concluído

- [x] Adicionar `priority` ao schema `tasks` e migrar tarefas antigas para `medium` em `backend/src/db/schema.ts`.
- [x] Validar somente `high`, `medium` e `low` em `backend/src/routes/tasks.ts`.
- [x] Definir prioridade padrão `medium` no cadastro da tarefa.
- [x] Atualizar criação e edição para salvar a prioridade sem alterar outros campos.
- [x] Ordenar tarefas por Alta, Média e Baixa, mantendo criação dentro da mesma prioridade.
- [x] Implementar `GET /api/tasks?priority=` com filtro válido e erro 400 para valor inválido.
- [x] Testar migração, valores inválidos, ordenação, filtro e edição isolada em `backend/src/routes/tasks.test.ts`.
- [x] Adicionar seletor de prioridade no formulário de `frontend/src/pages/TasksPage.tsx`.
- [x] Adicionar filtro Todas/Alta/Média/Baixa e badges de prioridade na lista.
- [x] Conectar prioridade e filtro ao módulo `frontend/src/services/api.ts`.
- [x] Estilizar seletor, filtro e badges em `frontend/src/pages/TasksPage.css`.
- [x] Testar o fluxo integrado de criação, filtro, alteração e ordenação em `frontend/src/pages/TasksPage.test.tsx`.
- [x] Verificar a Definição de pronto do `rules.md`.
