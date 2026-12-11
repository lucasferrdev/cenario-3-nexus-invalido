# Tasks — lembrete

## Pendente


## Concluído

- [x] Criar a estrutura inicial do backend Express/TypeScript em `backend/`, incluindo package.json, tsconfig, scripts de desenvolvimento, teste e build.
- [x] Criar a estrutura inicial do frontend React/TypeScript/Vite em `frontend/`, incluindo index.html, main.tsx, App.tsx, vite.config.ts, package.json e scripts de desenvolvimento, teste e build.
- [x] Criar os arquivos de ambiente `backend/.env.example` e `frontend/.env.example`, documentando a URL da API, origem do frontend e segredos de sessão.
- [x] Configurar a conexão SQLite em `backend/src/db/database.ts` e criar o schema de tarefas e lembretes em `backend/src/db/schema.ts`, com chave estrangeira e unicidade de task_id por usuário.
- [x] Implementar a sessão/cookie HttpOnly em `backend/src/middleware/auth.ts` e proteger as rotas de lembrete por usuário autenticado.
- [x] Configurar CORS com origem vinda de variável de ambiente e credenciais em `backend/src/app.ts`.
- [x] Implementar validação de tarefa existente, data/hora futura e horário inválido em `backend/src/services/reminderService.ts`.
- [x] Implementar o endpoint POST /api/reminders em `backend/src/routes/reminders.ts`, incluindo resposta 201 e erros 400, 404 e 409.
- [x] Implementar o endpoint GET /api/reminders em `backend/src/routes/reminders.ts`, filtrando lembretes pelo usuário autenticado.
- [x] Implementar o endpoint PUT /api/reminders/:id em `backend/src/routes/reminders.ts`, com validação de horário e isolamento por usuário.
- [x] Implementar o endpoint DELETE /api/reminders/:id em `backend/src/routes/reminders.ts`, com isolamento por usuário.
- [x] Garantir a remoção em cascata do lembrete ao remover uma tarefa, usando chave estrangeira ou a operação da feature de tarefas.
- [x] Testar o serviço de lembrete: horário futuro, horário passado/atual, tarefa ausente, duplicidade e tarefa de outro usuário.
- [x] Testar os endpoints de lembrete e o isolamento de dados entre usuários em `backend/src/routes/reminders.test.ts`.
- [x] Criar o módulo centralizado de chamadas HTTP em `frontend/src/services/api.ts`, com URL base, credentials include e mensagens de erro utilizáveis.
- [x] Criar os tokens e estilos base em `frontend/src/styles/tokens.css`, base.css e components.css, conforme a identidade visual de `architecture.md`.
- [x] Criar a tela de lembretes em `frontend/src/pages/Reminders.tsx`, com rota em `frontend/src/App.tsx` e navegação pela área logada.
- [x] Criar o formulário em `frontend/src/components/ReminderForm.tsx`, com seleção de tarefa, data/hora, validação local, erro junto ao campo e bloqueio de envio duplicado.
- [x] Criar a lista e os estados em `frontend/src/components/ReminderList.tsx` e ReminderItem.tsx, incluindo carregamento, vazio, erro, sucesso e ação de tentar novamente.
- [x] Integrar criação e consulta de lembretes à API, atualizando a lista somente após confirmação do backend.
- [x] Integrar edição de lembrete à API e refletir o novo horário na lista após confirmação.
- [x] Integrar remoção de lembrete à API com diálogo de confirmação acessível; cancelar deve manter o lembrete e restaurar o foco.
- [x] Implementar a Notification API em `frontend/src/services/reminderNotifications.ts`, incluindo solicitação de permissão, aviso vencido e fallback em interface.
- [x] Estilizar a tela e todos os estados em CSS, com responsividade em 390px, 768px e 1440px, foco visível e sem rolagem horizontal em 320px.
- [x] Testar o formulário e os estados da interface, incluindo horário passado, tarefa ausente, envio duplicado e mensagens de erro.
- [x] Testar a interface de edição, remoção, cancelamento da confirmação e estados de carregamento/vazio/erro/sucesso.
- [x] Testar a Notification API com permissão concedida, negada e indisponível.
- [x] Testar o fluxo integrado pela interface: entrar, selecionar tarefa, criar, consultar, editar, remover e conferir os resultados.
- [x] Testar uma requisição real do frontend ao backend e confirmar que o CORS com credenciais não bloqueia o fluxo.
- [x] Verificar a Definição de pronto do `rules.md`: testes, type-check, build, servidores, HTTP 200, integração CORS e revisão de UI.
