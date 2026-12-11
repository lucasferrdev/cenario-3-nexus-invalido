# Spec — cadastro

## Objetivo

Permitir que uma pessoa crie uma conta com e-mail e senha e entre automaticamente
no produto.

## Comportamento esperado

### Criar conta

- **Given** que a pessoa informou um e-mail válido e uma senha com pelo menos 8 caracteres
- **When** ela envia o cadastro
- **Then** a conta é criada, a sessão é iniciada e a pessoa entra diretamente na área logada

- **Given** que o e-mail informado já está cadastrado
- **When** a pessoa envia o cadastro
- **Then** o sistema impede o cadastro e mostra a mensagem “Este e-mail já está cadastrado.”

- **Given** que o e-mail informado é inválido
- **When** a pessoa envia o cadastro
- **Then** o sistema mostra “Informe um e-mail válido.” junto ao campo de e-mail

- **Given** que a senha tem menos de 8 caracteres
- **When** a pessoa envia o cadastro
- **Then** o sistema mostra “A senha precisa ter pelo menos 8 caracteres.” junto ao campo de senha

### Falha e envio duplicado

- **Given** que o cadastro está sendo enviado
- **When** a pessoa tenta enviar novamente
- **Then** o envio duplicado é impedido

- **Given** que ocorreu uma falha de conexão ou erro do servidor
- **When** a pessoa envia o cadastro
- **Then** a interface mostra uma mensagem clara e permite tentar novamente

## Casos de borda e erros

- E-mail obrigatório.
- E-mail normalizado antes da validação e armazenamento.
- Senha obrigatória, com mínimo de 8 caracteres.
- Não permitir duas contas com o mesmo e-mail.
- Não retornar senha ou hash de senha nas respostas.
- Não expor detalhes internos em mensagens de erro.
- Manter o usuário na tela de cadastro quando o cadastro falhar.
- Criar a sessão somente após a conta ser criada com sucesso.

## Restrições

- O produto funciona na web.
- O cadastro atende ao uso pessoal.
- Não usar serviços pagos.
