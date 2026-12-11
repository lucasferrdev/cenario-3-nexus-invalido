# Design — organizacao-prioridade

## 1. Resumo técnico e trade-offs

A feature reutiliza a arquitetura existente: React/Vite no frontend,
Express/TypeScript no backend e SQLite. Cada tarefa passa a ter uma prioridade
entre Alta, Média e Baixa.

A API valida os valores, ordena a lista por prioridade e aceita o filtro
`?priority=`. A interface mostra um seletor no formulário, um filtro acima da
lista e um badge em cada tarefa.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/tasks.ts` — validação, filtro e ordenação.
- `backend/src/db/schema.ts` — coluna `priority`.
- `backend/src/middleware/auth.ts` — isolamento por usuário.

### Frontend

- `frontend/src/pages/TasksPage.tsx` — seletor, filtro e badges.
- `frontend/src/pages/TasksPage.css` — estilos de prioridade.
- `frontend/src/services/api.ts` — envio e filtro de prioridade.
- `frontend/src/pages/TasksPage.test.tsx` — fluxo integrado.

## 3. Modelo de dados

Campo `priority` na tabela `tasks`:

- `high`: prioridade Alta.
- `medium`: prioridade Média.
- `low`: prioridade Baixa.

Regras:

- O valor padrão para tarefas novas é `medium`.
- Tarefas antigas recebem `medium` na migração.
- O campo não pode receber valor desconhecido.
- A prioridade é isolada por usuário por pertencer à tarefa.

## 4. Contrato de interface

### Consultar tarefas

- `GET /api/tasks`
- Resposta 200: tarefas ordenadas por Alta, Média e Baixa.

### Filtrar tarefas

- `GET /api/tasks?priority=high`
- Valores aceitos: `high`, `medium`, `low`.
- Resposta 200: tarefas da prioridade escolhida.
- Resposta 400: prioridade inválida.

### Criar ou editar tarefa

- `POST /api/tasks`
- `PUT /api/tasks/:id`
- Request inclui `priority`.
- Resposta 400: prioridade inválida.
- Resposta 404: tarefa não encontrada ou de outro usuário.

## 5. Telas e estados

### Tela Minhas tarefas

- Campo de prioridade no formulário, com opções Alta, Média e Baixa.
- Filtro acima da lista com opções Todas, Alta, Média e Baixa.
- Badge de prioridade em cada tarefa.
- Estados de carregamento, vazio, erro e sucesso mantidos.
- Ao alterar prioridade, a lista é atualizada somente após confirmação da API.

## 6. Integração frontend ↔ backend

- `frontend/src/services/api.ts` envia `priority` e monta `?priority=`.
- O frontend usa `credentials: "include"`.
- O backend exige sessão válida e filtra por `user_id`.
- A URL base vem de `VITE_API_URL`.

## 7. Ordem de implementação

1. Adicionar a coluna `priority` e migrar tarefas antigas para Média.
2. Criar validação dos valores permitidos.
3. Definir prioridade padrão no cadastro da tarefa.
4. Atualizar criação e edição para salvar prioridade.
5. Ordenar a consulta por prioridade e data de criação.
6. Implementar filtro por query string.
7. Criar seletor de prioridade no formulário.
8. Criar filtro e badges na tela.
9. Testar alteração sem mudar outros campos.
10. Testar fluxo integrado pela interface.
11. Executar testes, type-check, build e verificação da Definição de pronto.

## 8. Testes

### Backend

- Criar tarefa com cada prioridade.
- Rejeitar prioridade inválida.
- Migrar tarefa antiga para Média.
- Ordenar Alta, Média e Baixa.
- Filtrar por prioridade.
- Alterar apenas a prioridade.

### Frontend

- Selecionar prioridade no formulário.
- Exibir badge correto.
- Filtrar a lista.
- Mostrar todas as tarefas ao escolher Todas.
- Manter dados ao alterar prioridade.

### Fluxo integrado

- Criar tarefas com prioridades diferentes, filtrar, alterar uma prioridade,
  confirmar a ordenação e o resultado pela interface.

## 9. Riscos e mitigações

- **Tarefas antigas sem prioridade:** migrar para Média.
- **Valor inválido:** validar no backend e no frontend.
- **Filtro desalinhado:** usar a mesma fonte de valores no frontend e backend.
- **Perda de dados ao editar:** enviar todos os campos existentes na atualização.

## 10. Diagrama

```mermaid
flowchart TD
    A[Pessoa abre Minhas tarefas] --> B[Frontend busca tarefas]
    B --> C[Backend ordena por prioridade]
    C --> D[Exibir lista e filtro]
    D --> E{Pessoa altera prioridade?}
    E -- Sim --> F[Selecionar Alta, Média ou Baixa]
    F --> G[PUT /api/tasks/:id]
    G --> H{Valor válido?}
    H -- Não --> I[Mostrar erro]
    H -- Sim --> J[Salvar prioridade]
    J --> K[Atualizar lista]
    D --> L{Pessoa filtra?}
    L -- Sim --> M[GET /api/tasks?priority=...]
    M --> N[Exibir tarefas filtradas]
```
