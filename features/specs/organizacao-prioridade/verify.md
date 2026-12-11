# Verificação — organizacao-prioridade

Data: 2026-12-11

## Inventário

- Tasks concluídas: 13
- Tasks pendentes: 0
- Resultado do checklist: 13/13 concluídas

## Critérios do spec.md

### Atendidos

- Criar tarefa com Alta, Média ou Baixa.
- Valor padrão Média.
- Migrar tarefas antigas para Média.
- Rejeitar prioridade inválida.
- Ordenar Alta, Média e Baixa.
- Manter a ordem de criação dentro da mesma prioridade.
- Filtrar por prioridade.
- Mostrar todas ao escolher Todas.
- Exibir badge de prioridade.

### Não atendidos

- Não há teste integrado de alteração somente da prioridade.
- Não há teste integrado de filtro “Todas” e ordenação completa.
- O erro de prioridade inválida não é exibido junto ao campo.

## Testes

- Backend: 21/21 testes passaram.
- Frontend: 21/21 testes passaram.
- Testes backend cobrem migração, ordenação, filtro e valores inválidos.
- Teste frontend cobre filtro por Alta, mas não alteração isolada nem “Todas”.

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

- `frontend/src/pages/TasksPage.tsx:194` - seletor de prioridade está correto e usa label.
- `frontend/src/pages/TasksPage.tsx:286` - filtro está correto e usa label.
- `frontend/src/pages/TasksPage.tsx:364` - badge usa tokens e texto claro.
- `frontend/src/pages/TasksPage.tsx:177` - erro de prioridade inválida usa alerta geral,
  não erro junto ao campo.

## Regras do rules.md

- API e dados isolados por usuário: aprovado.
- Ordenação e filtro: aprovado.
- Alteração preserva os demais campos: aprovado.
- Cobertura integrada completa: pendente.

## Resultado

⚠️ Parcial

A prioridade funciona no backend e na interface, mas faltam testes de alteração
isolada, filtro “Todas” e ordenação completa, além de erro junto ao campo.

Correções necessárias:

1. Cobrir alteração somente da prioridade no teste integrado.
2. Cobrir filtro “Todas” e ordenação Alta/Média/Baixa.
3. Mostrar erro de prioridade inválida junto ao seletor.
