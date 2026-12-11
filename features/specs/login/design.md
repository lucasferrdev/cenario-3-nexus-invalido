# Design — login

## 1. Resumo técnico e trade-offs

O login reutiliza a arquitetura existente: React/Vite no frontend,
Express/TypeScript no backend e SQLite. O backend compara a senha enviada com o
hash armazenado e cria uma sessão por cookie HttpOnly.

O frontend valida os campos básicos, chama o endpoint de login e consulta a sessão
para decidir se a pessoa está autenticada. A solução evita serviços externos e
mantém o fluxo simples para a primeira versão.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/auth.ts` — endpoint `POST /api/auth/login` e
  `GET /api/auth/session`.
- `backend/src/middleware/auth.ts` — proteção de rotas e sessão.
- `backend/src/db/schema.ts` — consulta do usuário e hash da senha.
- `backend/src/app.ts` — registro das rotas de autenticação.

### Frontend

- `frontend/src/pages/AuthPage.tsx` — modo de login.
- `frontend/src/pages/AuthPage.css` — estados e estilização da tela.
- `frontend/src/services/api.ts` — chamadas `login` e `getSession`.
- `frontend/src/App.tsx` — redirecionamento por sessão.

### Testes

- `backend/src/routes/auth.test.ts` — credenciais válidas, inválidas e sessão.
- `frontend/src/pages/AuthPage.test.tsx` — fluxo de login pela interface.

## 3. Modelo de dados

O login consulta a tabela `users`:

- `id`: identificador do usuário.
- `email`: e-mail normalizado.
- `password_hash`: hash da senha.

Regras:

- O e-mail é normalizado antes da consulta.
- A senha é comparada com o hash no backend.
- O retorno nunca inclui `password_hash`.
- A sessão guarda apenas o identificador do usuário.

## 4. Contrato de interface

### Entrar

- Endpoint: `POST /api/auth/login`
- Request:

```json
{
  "email": "pessoa@example.com",
  "password": "senha-segura"
}
```

- Resposta 200:

```json
{
  "user": {
    "id": "uuid",
    "email": "pessoa@example.com"
  }
}
```

- Resposta 401:
  - `E-mail ou senha incorretos.`

### Consultar sessão

- Endpoint: `GET /api/auth/session`
- Resposta 200: usuário autenticado.
- Resposta 401: sessão inválida ou inexistente.

Todas as chamadas usam `credentials: "include"`.

## 5. Telas e estados

### Tela de autenticação

- Caminho: `frontend/src/pages/AuthPage.tsx`.
- Entrada: a pessoa abre o produto sem sessão ou escolhe “Entrar”.
- Elementos: título, e-mail, senha, botão “Entrar” e link para cadastro.
- Estados:
  - Carregando: botão “Acessando…” e campos desabilitados.
  - Erro: mensagem genérica “E-mail ou senha incorretos.”.
  - Erro de conexão: mensagem clara e possibilidade de nova tentativa.
  - Sucesso: entrada na área logada.
- Sessão inválida leva a pessoa de volta para esta tela.

## 6. Integração frontend ↔ backend

- `frontend/src/services/api.ts` centraliza `login` e `getSession`.
- O frontend envia `credentials: "include"`.
- A URL base vem de `VITE_API_URL`.
- O backend permite a origem do frontend por `FRONTEND_ORIGIN`.
- O CORS usa credenciais e não usa `*`.
- `frontend/src/App.tsx` consulta a sessão e decide entre login e área logada.

## 7. Ordem de implementação

1. Confirmar consulta do usuário por e-mail normalizado.
2. Comparar a senha com o hash no backend.
3. Criar a sessão após credenciais válidas.
4. Implementar `POST /api/auth/login`.
5. Implementar `GET /api/auth/session`.
6. Criar o modo de login na tela de autenticação.
7. Conectar o formulário ao backend pelo módulo de serviço HTTP.
8. Tratar credenciais inválidas com mensagem genérica.
9. Redirecionar sessão inválida para login.
10. Impedir envio duplicado e mostrar carregamento.
11. Testar o fluxo integrado pela interface.
12. Executar testes, type-check, build e verificação da Definição de pronto.

## 8. Testes

### Backend

- Login válido cria sessão.
- Login inválido retorna 401 com mensagem genérica.
- E-mail normalizado funciona.
- Sessão válida retorna usuário.
- Sessão inválida retorna 401.
- Senha ou hash não aparecem em respostas.

### Frontend

- Enviar e-mail e senha válidos.
- Mostrar mensagem genérica para credenciais inválidas.
- Impedir envio duplicado.
- Mostrar carregamento.
- Redirecionar para área logada após sucesso.
- Redirecionar para login após sessão inválida.

### Fluxo integrado

- A pessoa abre o login, informa credenciais válidas, envia e chega à área logada
  sem chamar a API manualmente.

## 9. Riscos e mitigações

- **Diferenciar e-mail de senha incorretos:** usar mensagem genérica única.
- **Token em armazenamento do navegador:** usar cookie HttpOnly.
- **Sessão inválida:** consultar a sessão e redirecionar para login.
- **Envio duplicado:** desabilitar campos e botão durante a requisição.
- **Falha de rede:** mostrar mensagem clara e permitir nova tentativa.

## 10. Diagrama

```mermaid
flowchart TD
    A[Pessoa abre o login] --> B[Informa e-mail e senha]
    B --> C[Frontend valida campos]
    C --> D[POST /api/auth/login]
    D --> E{Credenciais válidas?}
    E -- Não --> F[Mostrar erro genérico]
    E -- Sim --> G[Criar sessão por cookie]
    G --> H[GET /api/auth/session]
    H --> I{Sessão válida?}
    I -- Não --> J[Redirecionar para login]
    I -- Sim --> K[Entrar na área logada]
```
