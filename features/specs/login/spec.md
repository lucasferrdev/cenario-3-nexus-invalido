# Spec — login

## Objetivo

Permitir que uma pessoa entre com e-mail e senha, mantenha uma sessão válida e
acesse a área logada do produto.

## Comportamento esperado

### Entrar

- **Given** que existe uma conta com o e-mail informado
- **When** a pessoa informa a senha correta e envia o login
- **Then** a sessão é criada e a pessoa entra na área logada

- **Given** que o e-mail ou a senha estão incorretos
- **When** a pessoa envia o login
- **Then** o sistema mostra “E-mail ou senha incorretos.” sem revelar qual dado está errado

- **Given** que o login está sendo enviado
- **When** a pessoa tenta enviar novamente
- **Then** o envio duplicado é impedido

### Sessão

- **Given** que existe uma sessão válida
- **When** a pessoa abre uma rota da área logada
- **Then** o conteúdo da área logada é exibido

- **Given** que a sessão é inválida ou expirou
- **When** a pessoa abre uma rota da área logada
- **Then** ela é redirecionada para a tela de login

- **Given** que ocorreu uma falha de conexão ou erro do servidor
- **When** a pessoa envia o login
- **Then** a interface mostra uma mensagem clara e permite tentar novamente

## Casos de borda e erros

- E-mail obrigatório e válido.
- Senha obrigatória.
- Não revelar se o e-mail ou a senha está incorreto.
- Não mostrar senha ou hash de senha em respostas ou logs.
- Não guardar token de sessão em `localStorage`.
- Bloquear envio duplicado enquanto o login está em andamento.
- Redirecionar sessão inválida para login.
- Não mostrar dados de outra conta.

## Restrições

- O produto funciona na web.
- A sessão usa cookie HttpOnly.
- Não usar serviços pagos.
