# Spec — gerenciamento-tarefas

## Objetivo

Permitir que uma pessoa crie, consulte, edite, conclua e exclua suas tarefas
pessoais.

## Comportamento esperado

### Criar tarefa

- **Given** que a pessoa informou título válido, descrição opcional e data/hora de conclusão
- **When** ela envia o formulário
- **Then** a tarefa é criada como pendente e aparece na lista

- **Given** que o título está vazio ou tem mais de 120 caracteres
- **When** a pessoa envia o formulário
- **Then** o sistema mostra o erro junto ao campo de título

- **Given** que a descrição tem mais de 1000 caracteres
- **When** a pessoa envia o formulário
- **Then** o sistema mostra o erro e não cria a tarefa

- **Given** que a data/hora de conclusão não foi informada ou é inválida
- **When** a pessoa envia o formulário
- **Then** o sistema mostra “Selecione a data e hora de conclusão.”

### Editar tarefa

- **Given** que existe uma tarefa
- **When** a pessoa altera título, descrição ou prazo e salva
- **Then** a tarefa é atualizada e a lista mostra os novos dados

- **Given** que a pessoa cancela a edição
- **When** ela escolhe cancelar
- **Then** os dados da tarefa permanecem intactos

### Concluir tarefa

- **Given** que existe uma tarefa criada com prazo
- **When** a pessoa seleciona o check redondo antes do título
- **Then** a tarefa fica concluída e o título é taxado

- **Given** que uma tarefa está concluída
- **When** a pessoa desmarca o check
- **Then** a tarefa volta a ficar pendente e o título perde o risco

- **Given** que uma tarefa não possui prazo
- **When** a pessoa tenta concluir
- **Then** o sistema impede a ação e orienta editar a tarefa para definir o prazo

### Excluir tarefa

- **Given** que existe uma tarefa
- **When** a pessoa solicita exclusão e confirma
- **Then** a tarefa e seus lembretes vinculados são removidos

- **Given** que a pessoa cancela a confirmação
- **When** ela escolhe cancelar
- **Then** a tarefa permanece intacta

### Estados da lista

- **Given** que a lista está sendo carregada
- **When** a pessoa abre a tela
- **Then** o carregamento é exibido

- **Given** que não existem tarefas
- **When** a pessoa abre a tela
- **Then** o estado vazio é exibido

- **Given** que ocorreu erro ao carregar
- **When** a pessoa abre a tela
- **Then** o erro é exibido com ação para tentar novamente

## Casos de borda e erros

- Título obrigatório com 1 a 120 caracteres.
- Descrição opcional com até 1000 caracteres.
- Prazo obrigatório para tarefas novas.
- O check de conclusão só fica disponível após a tarefa ser criada.
- Impedir envio duplicado enquanto uma ação está em andamento.
- Mostrar resultado de criação, edição, conclusão, reabertura e exclusão.
- Mostrar erro de conexão ou servidor e permitir nova tentativa.
- Isolar tarefas por usuário autenticado.
- Excluir lembretes vinculados ao excluir uma tarefa.

## Restrições

- O produto funciona na web.
- O banco principal é SQLite.
- Não usar serviços pagos.
