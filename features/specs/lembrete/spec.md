# Spec — lembrete

## Objetivo

Permitir que uma pessoa crie, consulte, edite e remova um lembrete ligado a uma tarefa pessoal. O lembrete deve usar uma data e hora futuras e avisar a pessoa no horário previsto.

## Comportamento esperado

### Criar lembrete

- **Given** que existe uma tarefa sem lembrete
- **When** a pessoa informa uma data e hora futuras e confirma
- **Then** o lembrete é criado, associado à tarefa e exibido na lista

- **Given** que existe uma tarefa que já possui lembrete
- **When** a pessoa tenta criar outro lembrete para a mesma tarefa
- **Then** o sistema impede a criação e informa que a tarefa já possui um lembrete

### Editar lembrete

- **Given** que existe um lembrete
- **When** a pessoa informa uma nova data e hora futuras e confirma
- **Then** o lembrete é atualizado e a lista mostra o novo horário

### Remover lembrete

- **Given** que existe um lembrete
- **When** a pessoa solicita a remoção e confirma
- **Then** o lembrete deixa de existir e a lista é atualizada

- **Given** que a pessoa cancela a confirmação de remoção
- **When** ela escolhe cancelar
- **Then** o lembrete permanece intacto

### Receber aviso

- **Given** que existe um lembrete com horário alcançado
- **When** a aplicação está aberta e a pessoa autorizou notificações do navegador
- **Then** o navegador mostra uma notificação referente à tarefa

- **Given** que existe um lembrete com horário alcançado
- **When** a aplicação está aberta e a pessoa não autorizou notificações do navegador
- **Then** a interface mostra o aviso de lembrete vencido

- **Given** que o navegador está fechado
- **When** o horário do lembrete chega
- **Then** o sistema não pode garantir uma notificação; o lembrete permanece disponível para consulta ao abrir a aplicação

### Remover tarefa

- **Given** que uma tarefa possui lembrete
- **When** a tarefa é removida
- **Then** o lembrete associado também é removido

## Casos de borda e erros

- Não permitir data ou hora passada, nem o horário atual.
- Mostrar o erro junto ao campo de data/hora e manter os dados informados.
- Não permitir criar lembrete sem uma tarefa selecionada.
- Não permitir mais de um lembrete por tarefa.
- Tratar falha de conexão ou erro do servidor com mensagem clara e possibilidade de tentar novamente.
- Impedir envio duplicado enquanto a criação ou edição está em andamento.
- Exibir estado vazio quando não houver lembretes.
- Exibir estado de carregamento enquanto a lista é buscada.
- Exibir erro de carregamento com ação para tentar novamente.
- Não mostrar senha, token ou dados de outro usuário.

## Restrições

- O produto deve funcionar na web.
- Não usar serviços pagos.
- A primeira versão atende ao uso pessoal.
- A entrega de notificação depende de o navegador/aplicação estar aberto; não há serviço externo de push.
