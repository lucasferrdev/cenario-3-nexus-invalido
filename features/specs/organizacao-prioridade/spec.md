# Spec — organizacao-prioridade

## Objetivo

Permitir que uma pessoa defina, visualize, filtre e ordene tarefas por
prioridade.

## Comportamento esperado

### Definir prioridade

- **Given** que a pessoa está criando ou editando uma tarefa
- **When** ela escolhe Alta, Média ou Baixa
- **Then** a prioridade é salva e exibida na tarefa

- **Given** que uma tarefa antiga não possui prioridade
- **When** ela é carregada
- **Then** a tarefa recebe prioridade Média

- **Given** que a API recebe uma prioridade fora de Alta, Média ou Baixa
- **When** a operação é enviada
- **Then** o sistema rejeita a operação

### Ordenar tarefas

- **Given** que existem tarefas com prioridades diferentes
- **When** a pessoa abre a lista
- **Then** as tarefas são ordenadas por Alta, Média e Baixa

- **Given** que tarefas têm a mesma prioridade
- **When** a lista é exibida
- **Then** elas mantêm a ordem de criação

### Filtrar tarefas

- **Given** que existem tarefas com prioridades diferentes
- **When** a pessoa escolhe um filtro
- **Then** apenas as tarefas daquela prioridade são exibidas

- **Given** que a pessoa escolhe “Todas”
- **When** o filtro é aplicado
- **Then** todas as tarefas são exibidas novamente

### Alterar prioridade

- **Given** que existe uma tarefa
- **When** a pessoa altera somente a prioridade e salva
- **Then** a prioridade muda sem alterar título, descrição, prazo ou conclusão

## Casos de borda e erros

- Valores aceitos: Alta, Média ou Baixa.
- Não permitir valor vazio ou desconhecido.
- Manter a prioridade atual quando a alteração falhar.
- Mostrar erro claro quando a prioridade não puder ser salva.
- Preservar dados existentes durante a migração de tarefas antigas.
- Isolar prioridades por usuário autenticado.
- Não alterar a ordem de criação dentro da mesma prioridade.

## Restrições

- O produto funciona na web.
- O banco principal é SQLite.
- Não usar serviços pagos.
