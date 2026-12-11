# Arquitetura do Projeto: cenario-3-nexus-novo

## Visão Geral

Aplicação web de lista de tarefas pessoais com frontend separado do backend. O frontend oferece a interface e o backend fornece a API, autenticação e persistência dos dados.

## Stack Tecnológico

### Backend

- **Linguagem:** TypeScript
- **Framework:** Express
- **Runtime:** Node.js

### Frontend

- **Framework:** React
- **Linguagem:** TypeScript
- **Build:** Vite

### Database

- **Principal:** SQLite
- **Cache:** Não aplicável
- **Search:** Não aplicável

### Ferramentas & Dependências

- **Testes:** Vitest
- **Build & Deploy:** Vite no frontend e TypeScript no backend
- **Observabilidade:** Logs de aplicação no backend
- **Authentication:** Sessão por cookie HttpOnly

## Padrões & Arquitetura

### Padrão de Design

API REST em camadas com rotas, serviços e acesso a dados. O frontend usa componentes React e um módulo centralizado de chamadas HTTP.

### Estrutura do Projeto

```text
cenario-3-nexus-novo/
├── backend/        ← API Express e persistência SQLite
├── frontend/       ← interface React com Vite
├── docs/           ← PRD e arquitetura
└── features/       ← specs das features
```

### Comunicação entre Componentes

O frontend chama o backend por HTTP usando uma URL base definida por `VITE_API_URL`. O backend permite a origem do frontend por `FRONTEND_ORIGIN`, habilita credenciais e não usa `*` com credenciais. As chamadas enviam `credentials: "include"` para manter a sessão por cookie.

## Identidade visual

- **Paleta:** `mint-accounts` — combina com uma ferramenta pessoal de produtividade, mantendo a interface neutra e clara.
  - Fundo `#f8f8f8` · Superfície `#eeeeee` · Texto `#0a0a0a` · Texto secundário `#6a6a6a`
  - Destaque `#1f6b3a` (texto sobre ele `#ffffff`) · Sucesso `#1f7a4d` · Erro `#b42318` · Aviso `#b54708`
- **Tipografia:** Instrument Sans / Instrument Sans
- **Raio:** `soft`
- **Densidade:** confortável
- **Tokens:** `frontend/src/styles/tokens.css`
- **Estilização:** CSS puro com tokens, reset e estilos de componentes

## Integrações Externas

- Notification API do navegador.
- Não há integração com serviços pagos.

## Segurança

- Sessão em cookie HttpOnly, com SameSite e Secure em produção.
- Senhas com hash forte.
- Dados isolados por usuário em todas as consultas.
- Segredos somente em variáveis de ambiente.

## Performance & Escalabilidade

SQLite é adequado à primeira versão pessoal e a um volume pequeno de usuários. A arquitetura deve permitir migrar o banco caso o volume cresça.

## Observações Importantes

- A feature `lembrete` depende da feature `gerenciamento-tarefas` para consultar e selecionar tarefas.
- A entrega de notificação no navegador depende de a aplicação estar aberta.

---

**Última atualização:** 2026-12-11
**Atualizado por:** skill specify
