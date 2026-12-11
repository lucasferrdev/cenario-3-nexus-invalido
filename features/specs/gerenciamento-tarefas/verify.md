# Verificação — gerenciamento-tarefas

Data: 2026-12-11

## Inventário

- Tasks concluídas: 12
- Tasks pendentes: 0
- Resultado do checklist: 12/12 concluídas

## Critérios do spec.md

### Atendidos

- Criar tarefa com título, descrição e prazo.
- Editar título, descrição e prazo.
- Concluir e reabrir tarefa com check redondo.
- Taxar título concluído.
- Excluir tarefa com confirmação.
- Cancelar exclusão.
- Isolar tarefas por usuário.
- Remover lembrete vinculado ao excluir tarefa.
- Estados de carregamento e vazio.

### Não atendidos

- O estado de erro de carga não oferece ação “Tentar novamente”.
- Erros de título e prazo não aparecem junto aos campos.
- O teste integrado não cobre erro de carga, erro de campo ou cancelamento da edição.

## Testes

- Backend: 21/21 testes passaram.
- Frontend: 21/21 testes passaram.
- Fluxo integrado de criar, editar, concluir, reabrir e excluir: aprovado.
- Erro de carga e validações negativas pela interface: não cobertos.

## Definição de pronto

- Type-check backend: passou.
- Type-check frontend: passou.
- Build backend: passou.
- Build frontend: passou.
- Frontend HTTP 200: passou.
- Entrypoint HTTP 200: passou.
- Backend HTTP 200: passou.
- CORS com credenciais: passou.
- Servidores iniciados pela validação: encerrados.

## Revisão de UI

- `frontend/src/pages/TasksPage.tsx:177` - erros de formulário aparecem em alerta geral;
  o spec exige erro junto ao campo.
- `frontend/src/pages/TasksPage.tsx:44` - erro de carga é armazenado em `error`, mas
  não há estado de erro com ação “Tentar novamente”.
- `frontend/src/pages/TasksPage.tsx:177` - não há `aria-invalid` nem `aria-describedby`
  nos campos de título, prazo ou descrição.

## Regras do rules.md

- Fluxo completo e atualização após confirmação da API: aprovado.
- Isolamento por usuário e remoção em cascata: aprovado.
- Estados de carregamento e vazio: aprovado.
- Estado de erro com retry e erros inline: pendente.

## Resultado

⚠️ Parcial

O fluxo principal funciona, mas o estado de erro de carga e os erros inline não
atendem integralmente ao spec e às regras.

Correções necessárias:

1. Criar estado de erro de carga com botão “Tentar novamente”.
2. Mostrar erros de título, prazo e descrição junto aos campos.
3. Cobrir erro de carga, validações negativas e cancelamento da edição em testes.
