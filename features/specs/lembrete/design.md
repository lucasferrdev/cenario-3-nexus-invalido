# Design — lembrete

## 1. Resumo técnico e trade-offs

A feature usa uma API REST em Node.js com Express e uma interface React. O banco principal é SQLite, escolhido para manter o projeto sem custo de serviços pagos e simplificar a primeira versão.

O lembrete pertence a uma tarefa e a uma pessoa usuária. Há apenas um lembrete por tarefa. A data e hora são armazenadas em UTC e exibidas no fuso horário local do navegador.

Para avisar no horário previsto, a interface usa a Notification API do navegador. Como não há serviço externo de push, uma notificação só pode ser garantida enquanto a aplicação está aberta. Quando a permissão é negada ou a aplicação está fechada, o lembrete continua disponível na lista e a interface mostra um aviso ao reabrir.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/reminders.ts` — rotas de criação, consulta, edição e remoção.
- `backend/src/services/reminderService.ts` — validação de regras e operação sobre lembretes.
- `backend/src/db/schema.ts` — tabela de lembretes e índice único por tarefa.
- `backend/src/db/database.ts` — conexão SQLite.
- `backend/src/middleware/auth.ts` — identificação da pessoa usuária pela sessão.
- `backend/src/app.ts` — registro das rotas e configuração de CORS.

### Frontend

- `frontend/src/pages/Reminders.tsx` — tela principal da feature.
- `frontend/src/components/ReminderForm.tsx` — seleção de tarefa, data e hora.
- `frontend/src/components/ReminderList.tsx` — lista e estados da tela.
- `frontend/src/components/ReminderItem.tsx` — item, edição e remoção.
- `frontend/src/services/api.ts` — chamadas HTTP centralizadas.
- `frontend/src/services/reminderNotifications.ts` — solicitação de permissão, verificação de lembretes vencidos e exibição da notificação.
- `frontend/src/styles/tokens.css` — tokens da identidade visual.
- `frontend/src/App.tsx` — rota da tela de lembretes.
- `frontend/src/main.tsx` — entrada da aplicação e imports de estilo.

### Documentação

- `docs/architecture/architecture.md` — stack, estrutura, comunicação e identidade visual.
- `features/specs/lembrete/spec.md` — comportamento verificável.
- `features/specs/lembrete/design.md` — este documento.

## 3. Modelo de dados

Tabela `reminders`:

- `id`: identificador único.
- `task_id`: tarefa associada; único, para garantir apenas um lembrete por tarefa.
- `user_id`: pessoa usuária proprietária da tarefa.
- `scheduled_at`: data e hora em UTC.
- `status`: `pending` ou `sent`.
- `created_at`: momento de criação.
- `updated_at`: momento da última alteração.

Regras do modelo:

- `task_id` e `user_id` devem apontar para uma tarefa pertencente à pessoa autenticada.
- A combinação `user_id + task_id` deve ser única.
- Ao remover uma tarefa, o lembrete associado deve ser removido por chave estrangeira ou pela operação da feature de tarefas.
- A edição de horário muda o status para `pending`.

## 4. Contrato de interface

Todas as requisições usam a sessão por cookie e `credentials: "include"`.

### Consultar lembretes

- `GET /api/reminders`
- Resposta 200: lista de lembretes com `id`, `task_id`, título da tarefa, `scheduled_at` e `status`.
- Resposta 401: sessão inválida.
- Resposta 500: falha ao consultar lembretes.

### Criar lembrete

- `POST /api/reminders`
- Request: `task_id` e `scheduled_at`.
- Resposta 201: lembrete criado.
- Resposta 400: tarefa ausente, horário passado ou horário inválido.
- Resposta 409: tarefa já possui lembrete.
- Resposta 404: tarefa não encontrada ou não pertence ao usuário.

### Editar lembrete

- `PUT /api/reminders/:id`
- Request: `scheduled_at`.
- Resposta 200: lembrete atualizado.
- Resposta 400: horário passado ou inválido.
- Resposta 404: lembrete não encontrado ou não pertence ao usuário.

### Remover lembrete

- `DELETE /api/reminders/:id`
- Resposta 204: lembrete removido.
- Resposta 404: lembrete não encontrado ou não pertence ao usuário.

Mensagens esperadas:

- `Escolha uma data e hora futuras.`
- `Esta tarefa já possui um lembrete.`
- `Selecione uma tarefa.`
- `Não foi possível salvar o lembrete. Tente novamente.`
- `Não foi possível carregar os lembretes. Tente novamente.`

## 5. Telas e estados

### Tela de lembretes

- Caminho do componente: `frontend/src/pages/Reminders.tsx`.
- Entrada: navegação pela área logada.
- Elementos principais: título “Lembretes”, botão “Criar lembrete”, lista de lembretes e formulário.
- Estados:
  - Carregando: skeleton da lista.
  - Vazio: “Você ainda não tem lembretes.” e ação “Criar primeiro lembrete”.
  - Erro: mensagem simples e botão “Tentar novamente”.
  - Sucesso: lembrete criado, editado ou removido com feedback visual.
- Ao criar ou editar, o formulário mostra tarefa, data e hora, estado de envio e erro junto ao campo.
- Ao remover, um diálogo pede confirmação. Cancelar mantém o lembrete e devolve o foco ao botão que abriu o diálogo.
- A página é responsiva em celular, tablet e desktop.
- O estilo usa `frontend/src/styles/tokens.css`, `base.css` e `components.css`.

## 6. Integração frontend ↔ backend

- O frontend centraliza requisições em `frontend/src/services/api.ts`.
- A URL base vem de `VITE_API_URL`, documentada em `frontend/.env.example`.
- O backend permite a origem do frontend via variável de ambiente `FRONTEND_ORIGIN`.
- O CORS usa credenciais habilitadas e não usa `*`.
- Todas as chamadas enviam `credentials: "include"`.
- O backend exige sessão válida e filtra lembretes pelo `user_id`.
- A interface consulta tarefas existentes pela API da feature `gerenciamento-tarefas`. Essa feature ainda não está implementada neste repositório, portanto a integração completa depende dela.

## 7. Ordem de implementação

1. Criar a estrutura do projeto React/Vite e Express/TypeScript.
2. Registrar a stack e a identidade visual em `docs/architecture/architecture.md`.
3. Criar a conexão SQLite e a tabela `reminders`.
4. Implementar validação, serviço e rotas do backend.
5. Implementar isolamento por usuário e remoção em cascata do lembrete ao remover tarefa.
6. Criar o módulo centralizado de chamadas HTTP.
7. Criar a tela de lembretes, formulário, lista e estados.
8. Implementar a Notification API e o aviso em interface como fallback.
9. Integrar a tela ao fluxo real de tarefas e sessão.
10. Executar testes, build, type-check, servidores e verificação HTTP.
11. Revisar a interface com `docs/guidelines/design/web-interface-guidelines.md` e verificar a Definição de pronto.

## 8. Testes

### Backend

- Validação de data/hora futura.
- Impedir mais de um lembrete por tarefa.
- Criar, editar, consultar e remover lembrete.
- Retornar erros de tarefa inexistente ou de outro usuário.
- Confirmar isolamento de dados entre usuários.
- Confirmar remoção do lembrete ao remover a tarefa.

### Frontend

- Criar lembrete com tarefa, data e hora válidas.
- Mostrar erro junto ao campo para horário passado.
- Impedir envio duplicado.
- Editar e remover lembrete.
- Cancelar remoção sem alterar o lembrete.
- Cobrir carregamento, vazio, erro e sucesso.
- Testar permissão de notificação concedida, negada e indisponível.

### Fluxo integrado

- Entrar na área logada, selecionar uma tarefa, criar lembrete, vê-lo na lista, editá-lo, removê-lo e confirmar o resultado pela interface.
- Testar uma requisição real do frontend ao backend sem erro de CORS.

## 9. Riscos e mitigações

- **Navegador fechado:** o lembrete não dispara uma notificação garantida. Mitigação: manter o lembrete na lista e mostrar avisos vencidos ao abrir a aplicação.
- **Permissão de notificação negada:** o navegador não mostra alerta. Mitigação: usar aviso em interface.
- **Fuso horário:** o usuário pode interpretar a hora incorretamente. Mitigação: armazenar em UTC e exibir em horário local.
- **Dependência de tarefas:** a feature precisa da API de tarefas. Mitigação: integrar somente após `gerenciamento-tarefas` existir ou documentar claramente a dependência.
- **Dados de usuários misturados:** risco de consultar lembrete de outra pessoa. Mitigação: filtrar por sessão e `user_id` em toda consulta.

## 10. Diagrama

```mermaid
flowchart TD
    A[Pessoa abre a tela de lembretes] --> B[Frontend busca lembretes]
    B --> C{Sessão válida?}
    C -- Não --> D[Redirecionar para login]
    C -- Sim --> E[Exibir lista ou estado vazio]
    E --> F[Pessoa cria ou edita lembrete]
    F --> G[Frontend valida data e hora]
    G --> H[POST ou PUT para API]
    H --> I{API válida?}
    I -- Não --> J[Exibir erro junto ao campo]
    I -- Sim --> K[Salvar no SQLite]
    K --> L[Atualizar lista]
    L --> M{Horário alcançado?}
    M -- Não --> E
    M -- Sim --> N{Permissão concedida?}
    N -- Sim --> O[Mostrar notificação do navegador]
    N -- Não --> P[Mostrar aviso na interface]
```
