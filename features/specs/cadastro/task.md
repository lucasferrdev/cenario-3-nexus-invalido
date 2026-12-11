# Tasks — cadastro

## Pendente

## Concluído

- [x] Confirmar a tabela `users` e o índice único de e-mail em `backend/src/db/schema.ts`.
- [x] Validar e-mail obrigatório/válido e senha com mínimo de 8 caracteres em `backend/src/routes/auth.ts`.
- [x] Aplicar hash forte à senha e criar o usuário no SQLite sem retornar senha ou hash.
- [x] Criar a sessão por cookie HttpOnly somente após o cadastro ser concluído.
- [x] Implementar `POST /api/auth/register` com respostas 201, 400, 409 e 500.
- [x] Testar cadastro válido, e-mail duplicado, validações, hash e sessão em `backend/src/routes/auth.test.ts`.
- [x] Adaptar o modo de cadastro em `frontend/src/pages/AuthPage.tsx` com campos, erros e carregamento.
- [x] Conectar o cadastro ao módulo `frontend/src/services/api.ts` com `credentials: include`.
- [x] Estilizar cadastro e estados em `frontend/src/pages/AuthPage.css`, seguindo os tokens existentes.
- [x] Testar o fluxo de cadastro pela interface, incluindo envio duplicado e entrada automática.
- [x] Verificar a Definição de pronto do `rules.md`.
