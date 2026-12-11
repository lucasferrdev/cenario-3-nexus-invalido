# Tasks — login

## Pendente

## Concluído

- [x] Confirmar consulta do usuário por e-mail normalizado em `backend/src/routes/auth.ts`.
- [x] Comparar a senha com o hash armazenado e criar sessão após credenciais válidas.
- [x] Implementar `POST /api/auth/login` com resposta 200 ou 401 genérica.
- [x] Implementar `GET /api/auth/session` para validar a sessão atual.
- [x] Testar login válido, credenciais inválidas, normalização, sessão e ausência de senha/hash em `backend/src/routes/auth.test.ts`.
- [x] Adaptar o modo de login em `frontend/src/pages/AuthPage.tsx` com carregamento e erro genérico.
- [x] Conectar login e consulta de sessão ao módulo `frontend/src/services/api.ts`.
- [x] Atualizar `frontend/src/App.tsx` para redirecionar sessão inválida ao login e sessão válida à área logada.
- [x] Estilizar estados de login em `frontend/src/pages/AuthPage.css` com identidade existente.
- [x] Testar o fluxo de login pela interface, incluindo envio duplicado e sessão inválida.
- [x] Verificar a Definição de pronto do `rules.md`.
