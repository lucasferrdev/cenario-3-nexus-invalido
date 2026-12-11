# Tasks — gerenciamento-tarefas

## Pendente

## Concluído

- [x] Confirmar o schema `tasks` com título, descrição, conclusão, prazo e data de criação em `backend/src/db/schema.ts`.
- [x] Validar título 1–120 caracteres, descrição até 1000 e prazo válido em `backend/src/routes/tasks.ts`.
- [x] Implementar `POST /api/tasks` criando tarefa pendente e `GET /api/tasks` filtrando por usuário.
- [x] Implementar `PUT /api/tasks/:id` para editar título, descrição, prazo e status.
- [x] Implementar `DELETE /api/tasks/:id` e remover lembretes vinculados por chave estrangeira.
- [x] Testar CRUD, validações, isolamento por usuário e remoção em cascata em `backend/src/routes/tasks.test.ts`.
- [x] Criar a tela principal em `frontend/src/pages/TasksPage.tsx` com formulário, lista e estados.
- [x] Criar o check redondo antes do título e taxar título concluído em `frontend/src/pages/TasksPage.css`.
- [x] Criar confirmação acessível de exclusão em `frontend/src/components/TaskDeleteDialog.tsx`.
- [x] Conectar criação, consulta, edição, conclusão e exclusão ao módulo `frontend/src/services/api.ts`.
- [x] Testar o fluxo integrado pela interface, incluindo cancelamento, estados e conclusão/reabertura.
- [x] Verificar a Definição de pronto do `rules.md`.
