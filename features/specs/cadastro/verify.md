# Verificação — cadastro

Data: 2026-12-11

## Inventário

- Tasks concluídas: 11
- Tasks pendentes: 0
- Resultado do checklist: 11/11 concluídas

## Critérios do spec.md

### Atendidos

- Cadastro válido cria usuário e inicia sessão.
- E-mail duplicado retorna erro claro.
- E-mail inválido e senha curta são validados.
- Senha é armazenada com hash forte.
- Senha e hash não são retornados.
- Envio duplicado é impedido pelo estado de carregamento.
- Falha de rede recebe mensagem clara.

### Não atendidos

- Erros de e-mail inválido e senha curta não aparecem junto aos campos.
- O teste da interface não cobre e-mail inválido, senha curta, e-mail duplicado ou falha de conexão.

## Testes

- Backend: 21/21 testes passaram.
- Frontend: 21/21 testes passaram.
- Teste de cadastro pela interface: existe apenas o caminho válido.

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

- `frontend/src/pages/AuthPage.tsx:70` - erros locais e da API são apresentados apenas em um alerta geral; o spec exige erro junto ao campo.
- `frontend/src/pages/AuthPage.tsx:70` - não há `aria-invalid` nem ligação `aria-describedby` para os campos.
- `frontend/src/styles/base.css:34` - `outline: none` possui substituto de foco em `:focus-visible`, portanto não constitui pendência.

## Regras do rules.md

- Fluxo completo e sessão por cookie: aprovado.
- Dados isolados e senha com hash forte: aprovado.
- Sem token em `localStorage`: aprovado.
- Erros de campo e cobertura de casos negativos: pendente.

## Resultado

⚠️ Parcial

O cadastro funciona no caminho válido, mas não atende integralmente ao spec de erros
de campo e não possui cobertura dos cenários negativos pela interface.

Correções necessárias:

1. Mostrar erros de e-mail e senha junto aos campos com `aria-invalid` e `aria-describedby`.
2. Cobrir e-mail inválido, senha curta, e-mail duplicado e falha de conexão no teste da interface.
