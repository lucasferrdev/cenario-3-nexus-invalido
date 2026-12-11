# Design — cadastro

## 1. Resumo técnico e trade-offs

O cadastro reutiliza a arquitetura existente do projeto: frontend React com Vite,
backend Express/TypeScript e banco SQLite. A pessoa informa e-mail e senha na tela
de autenticação, o backend valida os dados, cria o usuário e inicia a sessão por
cookie HttpOnly.

O cadastro usa o fluxo já existente em `backend/src/routes/auth.ts` e
`frontend/src/pages/AuthPage.tsx`. O trade-off é manter a implementação simples
para a primeira versão, sem integração com provedores externos de identidade.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/auth.ts` — endpoint `POST /api/auth/register`.
- `backend/src/db/schema.ts` — tabela `users` com e-mail único.
- `backend/src/middleware/auth.ts` — sessão por cookie e identificação do usuário.
- `backend/src/app.ts` — registro da rota de autenticação.

### Frontend

- `frontend/src/pages/AuthPage.tsx` — modo de cadastro e alternância com login.
- `frontend/src/pages/AuthPage.css` — estilização da tela de autenticação.
- `frontend/src/services/api.ts` — chamada `register`.
- `frontend/src/App.tsx` — entrada na área logada após cadastro.

### Testes

- `backend/src/routes/auth.test.ts` — cadastro, sessão e e-mail duplicado.
- `frontend/src/pages/AuthPage.test.tsx` — fluxo de cadastro pela interface.

## 3. Modelo de dados

Tabela `users`:

- `id`: identificador único.
- `email`: e-mail normalizado e único.
- `password_hash`: hash forte da senha.
- `created_at`: momento de criação.

Regras:

- O e-mail é convertido para minúsculas e sem espaços externos.
- A senha nunca é armazenada em texto puro.
- O e-mail é único no banco.
- A resposta nunca inclui `password_hash`.

## 4. Contrato de interface

### Criar conta

- Endpoint: `POST /api/auth/register`
- Request:

```json
{
  "email": "pessoa@example.com",
  "password": "senha-segura"
}
```

- Resposta 201:

```json
{
  "user": {
    "id": "uuid",
    "email": "pessoa@example.com"
  }
}
```

- Resposta 400:
  - e-mail inválido: `Informe um e-mail válido.`
  - senha curta: `A senha precisa ter pelo menos 8 caracteres.`
- Resposta 409:
  - e-mail já usado: `Este e-mail já está cadastrado.`
- Resposta 500:
  - falha inesperada: `Não foi possível acessar sua conta. Tente novamente.`

Todas as chamadas usam `credentials: "include"` para manter a sessão por cookie.

## 5. Telas e estados

### Tela de autenticação

- Caminho: `frontend/src/pages/AuthPage.tsx`.
- Entrada: a pessoa abre o produto sem sessão ou escolhe “Criar conta”.
- Elementos: título, e-mail, senha, botão “Criar conta” e link para entrar.
- Estados:
  - Carregando: botão “Acessando…” e campos desabilitados.
  - Erro de campo: mensagem junto ao campo.
  - Erro geral: mensagem clara acima do botão.
  - Sucesso: entrada automática na área logada.
- O formulário usa a identidade visual existente e respeita foco, contraste,
  responsividade e acessibilidade.

## 6. Integração frontend ↔ backend

- `frontend/src/services/api.ts` centraliza `POST /api/auth/register`.
- A URL base vem de `VITE_API_URL`.
- O frontend envia `credentials: "include"`.
- O backend permite a origem do frontend por `FRONTEND_ORIGIN`.
- O CORS usa credenciais e não usa `*`.
- A sessão é criada no backend em cookie HttpOnly.

## 7. Ordem de implementação

1. Confirmar a tabela `users` e o índice único de e-mail.
2. Implementar validação de e-mail e senha no backend.
3. Aplicar hash forte à senha e criar o usuário.
4. Criar a sessão após o cadastro.
5. Implementar o endpoint `POST /api/auth/register`.
6. Criar o modo de cadastro na tela de autenticação.
7. Conectar o formulário ao endpoint pelo módulo de serviço HTTP.
8. Tratar erros de campo, e-mail duplicado e falha de conexão.
9. Impedir envio duplicado e mostrar carregamento.
10. Testar o fluxo integrado pelo frontend.
11. Executar testes, type-check, build e verificação da Definição de pronto.

## 8. Testes

### Backend

- Cadastro válido cria usuário e inicia sessão.
- E-mail inválido retorna 400.
- Senha curta retorna 400.
- E-mail duplicado retorna 409.
- Senha não aparece em respostas ou logs.
- Hash da senha é armazenado.

### Frontend

- Alternar da tela de login para cadastro.
- Mostrar erro de e-mail inválido.
- Mostrar erro de senha curta.
- Impedir envio duplicado.
- Mostrar erro de e-mail já usado.
- Entrar automaticamente após cadastro.

### Fluxo integrado

- A pessoa abre o cadastro, informa e-mail/senha válidos, envia e chega à área logada
  sem chamar a API manualmente.

## 9. Riscos e mitigações

- **E-mail duplicado em concorrência:** o índice único do banco impede duplicidade.
- **Senha exposta:** nunca retornar senha ou hash; usar hash forte no backend.
- **Cadastro concluído sem sessão:** criar a sessão somente após inserir o usuário.
- **Envio duplicado:** desabilitar o botão e os campos durante a requisição.
- **Falha de rede:** mostrar mensagem clara e permitir nova tentativa.

## 10. Diagrama

```mermaid
flowchart TD
    A[Pessoa abre o cadastro] --> B[Informa e-mail e senha]
    B --> C[Frontend valida campos]
    C --> D[POST /api/auth/register]
    D --> E{Dados válidos?}
    E -- Não --> F[Mostrar erro junto ao campo]
    E -- Sim --> G{E-mail já existe?}
    G -- Sim --> H[Mostrar e-mail já cadastrado]
    G -- Não --> I[Gerar hash da senha]
    I --> J[Criar usuário no SQLite]
    J --> K[Criar sessão por cookie]
    K --> L[Entrar na área logada]
```
