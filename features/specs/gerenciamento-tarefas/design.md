# Design — gerenciamento-tarefas

## 1. Resumo técnico e trade-offs

A feature reutiliza a arquitetura existente: React/Vite no frontend,
Express/TypeScript no backend e SQLite. A tela principal permite criar,
consultar, editar, concluir e excluir tarefas pessoais.

O prazo de conclusão é obrigatório para tarefas novas. O status de conclusão
fica disponível somente após a tarefa ser criada. A tarefa mostra o check
redondo antes do título e taxa o título quando concluída.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/tasks.ts` — CRUD de tarefas.
- `backend/src/db/schema.ts` — tabela `tasks` e campos da tarefa.
- `backend/src/middleware/auth.ts` — proteção por usuário.
- `backend/src/app.ts` — registro das rotas de tarefas.

### Frontend

- `frontend/src/pages/TasksPage.tsx` — tela principal de tarefas.
- `frontend/src/pages/TasksPage.css` — layout, estados e check redondo.
- `frontend/src/components/TaskDeleteDialog.tsx` — confirmação de exclusão.
- `frontend/src/services/api.ts` — chamadas HTTP de tarefas.
- `frontend/src/App.tsx` — rota principal após login.

### Testes

- `backend/src/routes/tasks.test.ts` — CRUD, validações e isolamento.
- `frontend/src/pages/TasksPage.test.tsx` — fluxo integrado pela interface.

## 3. Modelo de dados

Tabela `tasks`:

- `id`: identificador único.
- `user_id`: usuário proprietário.
- `title`: título obrigatório, 1 a 120 caracteres.
- `description`: descrição opcional, até 1000 caracteres.
- `completed`: status de conclusão.
- `due_at`: data/hora de conclusão obrigatória para tarefas novas.
- `created_at`: momento de criação.

Regras:

- Todas as consultas filtram por `user_id`.
- O status inicial é pendente.
- O prazo é armazenado em UTC e exibido no horário local.
- Ao excluir uma tarefa, lembretes vinculados são removidos por chave estrangeira.

## 4. Contrato de interface

### Consultar tarefas

- `GET /api/tasks`
- Resposta 200: lista de tarefas do usuário.

### Criar tarefa

- `POST /api/tasks`
- Request:

```json
{
  "title": "Comprar pão",
  "description": "Ir ao mercado",
  "due_at": "2030-01-02T10:00:00.000Z"
}
```

- Resposta 201: tarefa criada como pendente.
- Resposta 400:
  - título inválido;
  - descrição longa;
  - prazo inválido ou ausente.

### Editar tarefa

- `PUT /api/tasks/:id`
- Request: título, descrição, status e prazo.
- Resposta 200: tarefa atualizada.
- Resposta 404: tarefa não encontrada ou de outro usuário.

### Excluir tarefa

- `DELETE /api/tasks/:id`
- Resposta 204: tarefa removida.
- Resposta 404: tarefa não encontrada ou de outro usuário.

## 5. Telas e estados

### Tela Minhas tarefas

- Caminho: `frontend/src/pages/TasksPage.tsx`.
- Entrada: rota principal após login.
- Elementos: título, botão “Ver lembretes”, botão “Sair”, formulário e lista.
- Formulário: título, descrição opcional e data/hora de conclusão.
- Estados:
  - Carregando: skeleton da lista.
  - Vazio: mensagem e orientação para criar a primeira tarefa.
  - Erro: mensagem clara e ação para tentar novamente.
  - Sucesso: feedback de criação, edição, conclusão, reabertura ou exclusão.
- Cada tarefa mostra check redondo antes do título, descrição, prazo e ações.
- Título concluído fica taxado.
- Exclusão usa confirmação acessível.

## 6. Integração frontend ↔ backend

- `frontend/src/services/api.ts` centraliza as chamadas de tarefas.
- O frontend usa `credentials: "include"`.
- A URL base vem de `VITE_API_URL`.
- O backend exige sessão válida e filtra por `user_id`.
- O CORS permite a origem do frontend com credenciais.

## 7. Ordem de implementação

1. Confirmar schema de tarefas com prazo e status.
2. Implementar validação de título, descrição e prazo.
3. Implementar criação e consulta por usuário.
4. Implementar edição e conclusão.
5. Implementar exclusão e remoção em cascata dos lembretes.
6. Criar tela principal e formulário.
7. Criar lista, check redondo, título taxado e prazo.
8. Criar diálogo de confirmação de exclusão.
9. Conectar todos os estados à API.
10. Testar fluxo integrado pela interface.
11. Executar testes, type-check, build e verificação da Definição de pronto.

## 8. Testes

### Backend

- Criar tarefa pendente com prazo.
- Rejeitar título vazio ou longo.
- Rejeitar descrição longa.
- Rejeitar prazo inválido ou ausente.
- Editar título, descrição, prazo e status.
- Excluir tarefa e lembrete vinculado.
- Isolar tarefas entre usuários.

### Frontend

- Criar tarefa com título, descrição e prazo.
- Editar tarefa.
- Marcar e desmarcar conclusão.
- Taxar o título concluído.
- Confirmar ou cancelar exclusão.
- Cobrir carregamento, vazio, erro e sucesso.

### Fluxo integrado

- Entrar, criar tarefa, vê-la na lista, editar, concluir, reabrir, excluir e
  conferir o resultado pela interface.

## 9. Riscos e mitigações

- **Tarefas antigas sem prazo:** orientar edição e impedir conclusão até definir.
- **Ação duplicada:** bloquear controles durante requisições.
- **Dados de outro usuário:** filtrar todas as consultas por sessão.
- **Exclusão acidental:** confirmar antes de remover.
- **Prazo interpretado incorretamente:** armazenar UTC e exibir horário local.

## 10. Diagrama

```mermaid
flowchart TD
    A[Pessoa abre Minhas tarefas] --> B[Frontend busca tarefas]
    B --> C{Sessão válida?}
    C -- Não --> D[Redirecionar para login]
    C -- Sim --> E[Exibir lista ou estado vazio]
    E --> F[Pessoa cria ou edita tarefa]
    F --> G[Frontend valida título, descrição e prazo]
    G --> H[POST ou PUT para API]
    H --> I{API válida?}
    I -- Não --> J[Mostrar erro]
    I -- Sim --> K[Salvar tarefa no SQLite]
    K --> L[Atualizar lista]
    L --> M{Pessoa marca conclusão?}
    M -- Sim --> N[Atualizar status e taxar título]
    M -- Não --> E
    L --> O{Pessoa exclui?}
    O -- Sim --> P[Confirmar e remover tarefa e lembretes]
```
