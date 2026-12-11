# Verificação — lembrete

Data: 2026-12-11

## Inventário

- Tasks concluídas: 30
- Tasks pendentes: 0
- Resultado do checklist: 30/30 concluídas

## Critérios do spec.md

### Atendidos

- Criar lembrete com tarefa, data e hora futuras.
- Impedir outro lembrete para uma tarefa que já possui lembrete.
- Editar a data e hora de um lembrete.
- Remover lembrete com confirmação.
- Cancelar a remoção sem alterar o lembrete.
- Mostrar uma notificação do navegador quando a permissão foi concedida.
- Mostrar aviso em interface quando a permissão foi negada ou a API não está disponível.
- Manter o lembrete disponível quando o navegador estava fechado.
- Remover o lembrete ao remover a tarefa, por chave estrangeira.
- Impedir data/hora passada ou igual ao momento atual.
- Mostrar erro junto ao campo de data/hora.
- Impedir criação sem tarefa selecionada.
- Impedir envio duplicado durante requisições.
- Exibir estados de carregamento, vazio, erro e sucesso.
- Isolar lembretes por usuário no backend.

### Não atendidos

- Nenhum critério do `spec.md` ficou sem atendimento.

## Testes

- Backend: 10/10 testes passaram.
- Frontend: 16/16 testes passaram.
- Fluxo integrado pela interface: aprovado.
- Isolamento de dados entre usuários: aprovado.
- Permissão de notificação concedida, negada e indisponível: aprovado.

## Definição de pronto

- Type-check backend: passou.
- Type-check frontend: passou.
- Build backend: passou.
- Build frontend: passou.
- Servidores backend e frontend: subiram sem erro.
- Frontend HTTP 200: passou.
- Entrypoint HTTP 200: passou.
- Backend HTTP 200: passou.
- CORS com credenciais: passou.
- Servidores iniciados pela validação: encerrados.

## Revisão de UI

### Achados

- `frontend/src/styles/components.css:116` - `@media (prefers-reduced-motion: reduce)` está aninhada dentro de `@media (hover: hover) and (pointer: fine)`, portanto a regra de movimento reduzido não é aplicada em dispositivos com entrada coarse ou em contextos sem hover.

### Checklist visual

- Tokens em um arquivo único e importados no entrypoint: aprovado.
- Identidade visual consistente: aprovado.
- Estados de botão, campo, carregamento, vazio, erro e sucesso: aprovado.
- Erros de campo e feedback de ações: aprovado.
- Confirmação destrutiva acessível: aprovado.
- Responsividade definida para 390px, 768px e 1440px: aprovado.
- Foco visível e navegação por teclado: aprovado.
- Contraste e legibilidade: aprovado.
- Nenhum placeholder ou texto genérico: aprovado.

## Regras do rules.md

### Pendências

- `frontend/src/pages/Reminders.tsx:36` - a carga de dados captura qualquer erro e mostra estado de erro genérico. Quando a API responde 401, a área autenticada não redireciona para a tela de login, contrariando a regra de redirecionamento para rotas da área logada sem sessão.
- `frontend/src/App.tsx:6` - a aplicação não possui rota de login para onde a sessão inválida possa ser redirecionada.

### Itens aprovados

- Estrutura do código em `backend/` e `frontend/`.
- Chamadas HTTP centralizadas com `credentials: "include"`.
- CORS com origem específica e credenciais.
- Dados isolados por usuário.
- Sessão em cookie HttpOnly.
- Validação no frontend e backend.
- Atualização visual somente após confirmação da API.
- Testes isolados e fluxo integrado.
- Remoção destrutiva com confirmação e cancelamento.

## Resultado

⚠️ Parcial

O comportamento principal da feature atende ao spec e os testes, tipos, builds, HTTP e CORS passaram. A feature não foi arquivada porque há pendências das regras:

1. Implementar o redirecionamento de sessão inválida para login e disponibilizar a rota de login correspondente.
2. Mover `@media (prefers-reduced-motion: reduce)` para fora da media query de hover.
