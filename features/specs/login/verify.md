# Verificação — login

Data: 2026-12-11

## Inventário

- Tasks concluídas: 11
- Tasks pendentes: 0
- Resultado do checklist: 11/11 concluídas

## Critérios do spec.md

### Atendidos

- Login válido cria sessão e abre a área logada.
- Credenciais inválidas usam mensagem genérica no backend.
- Sessão válida é consultada.
- Sessão inválida redireciona para login.
- Envio duplicado é impedido.
- Senha e hash não são expostos.

### Não atendidos

- O teste da interface não cobre credenciais inválidas ou sessão inválida.
- A validação local exige senha com pelo menos 8 caracteres, embora o spec do login
  exija apenas senha obrigatória.

## Testes

- Backend: 21/21 testes passaram.
- Frontend: 21/21 testes passaram.
- Teste de login pela interface: existe apenas o caminho válido.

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

- `frontend/src/pages/AuthPage.tsx:70` - erros são apresentados apenas em alerta geral;
  o login deve manter a mensagem genérica sem atribuir o erro a um campo.
- `frontend/src/pages/AuthPage.tsx:25` - validação local exige mínimo de 8 caracteres,
  divergindo do spec do login que exige apenas senha obrigatória.

## Regras do rules.md

- Sessão por cookie HttpOnly: aprovado.
- Redirecionamento por sessão: aprovado.
- Sem token em `localStorage`: aprovado.
- Cobertura dos cenários negativos pela interface: pendente.

## Resultado

⚠️ Parcial

O login válido e a sessão funcionam, mas faltam testes dos cenários negativos e há
uma validação local que diverge do spec.

Correções necessárias:

1. Ajustar a validação local do login para exigir somente senha preenchida.
2. Cobrir credenciais inválidas, falha de conexão e sessão inválida no teste da interface.
