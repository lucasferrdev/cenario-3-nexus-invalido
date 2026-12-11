# Verificação — lembrete

Data: 2026-12-11

## Inventário

- Tasks concluídas: 30
- Tasks pendentes: 0
- Resultado do checklist: 30/30 concluídas

## Critérios do spec.md

### Atendidos

- Criar, consultar, editar e remover lembrete.
- Impedir mais de um lembrete por tarefa.
- Validar data/hora futura.
- Mostrar erro junto ao campo de data/hora.
- Remover lembrete ao remover tarefa.
- Mostrar notificação quando a permissão foi concedida.
- Mostrar aviso em interface quando a permissão foi negada.
- Manter o lembrete disponível ao reabrir a aplicação.
- Isolar lembretes por usuário.

### Não atendidos

- Sessão inválida durante o carregamento da tela não redireciona para login.

## Testes

- Backend: 21/21 testes passaram.
- Frontend: 21/21 testes passaram.
- Fluxo integrado de lembrete: aprovado.
- Sessão expirada durante carga da tela: não coberta.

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

- `frontend/src/pages/Reminders.tsx:53` - qualquer erro de carga é tratado como erro
  genérico; uma resposta 401 não redireciona para login.
- `frontend/src/pages/Reminders.tsx:203` - estado de erro possui retry e os estados
  carregando, vazio e sucesso estão presentes.
- `frontend/src/components/ReminderForm.tsx` - erros de campo e estados de envio
  estão conectados ao formulário.

## Regras do rules.md

- Fluxo completo e dados isolados: aprovado.
- Sessão por cookie HttpOnly: aprovado.
- Redirecionamento após sessão inválida no carregamento inicial: aprovado.
- Redirecionamento quando a sessão expira durante o uso: pendente.

## Resultado

⚠️ Parcial

O lembrete atende ao spec principal, mas a sessão inválida durante o carregamento
da tela não leva a pessoa para login.

Correções necessárias:

1. Detectar resposta 401 em `loadData`.
2. Redirecionar para `/login` e limpar o estado autenticado.
3. Cobrir sessão expirada durante o uso no teste integrado.
