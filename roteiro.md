# Roteiro — Dados reais no Jarvis

Este roteiro organiza a migração do app (hoje com mocks) para dados reais do gateway OpenCode/OmniRoute.

## Status

- [x] Criar roteiro
- [x] 1. Autenticação (base implementada)
- [ ] 2. Cliente de API/gateway
- [ ] 3. Sessões reais
- [ ] 4. Chat real
- [ ] 5. Terminal real
- [ ] 6. Voz/status/tarefas reais
- [ ] 7. Fallback offline e polish

---

## 1. Autenticação (começar aqui)

**Objetivo:** ter uma fonte única de verdade para conexão (gateway + token) e estado de autenticação.

### Passos
- [x] Unificar armazenamento no `SecureStore` (chave única + migração de `auth_token`/`gateway_url` legados).
- [x] Criar camada de auth (`src/lib/auth.tsx`) com contexto:
  - `gatewayUrl`
  - `token`
  - `isLoading`
  - `isConfigured` (gateway definido)
  - `isAuthenticated` (token definido)
  - `saveConnection({ gatewayUrl, token })`
  - `logout()` / limpar token
- [x] Criar tela de conexão (`src/app/connect.tsx`) para informar URL do gateway e token.
- [x] Ajustar rota inicial (`src/app/index.tsx`) para redirecionar:
  - sem configuração/token -> `/connect`
  - configurado -> `/jarvis`
- [x] Atualizar `useSettings` para usar a mesma fonte de verdade da auth.
- [x] Atualizar hooks (`useVoice`, `useTerminal`, `useChat`) para ler conexão da auth/storage unificada.
- [x] Atualizar tela de Ajustes com ação de “Desconectar/limpar token”.

### Critério de pronto
- App abre na tela de conexão quando não há token.
- Salvar gateway+token leva para a Home.
- Token/gateway usados pelos sockets/requests são os mesmos salvos nos Ajustes.
- Logout limpa credenciais e volta para conexão.

---

## 2. Cliente de API/gateway

**Objetivo:** centralizar chamadas HTTP ao gateway.

### Passos
- [ ] Criar `src/lib/api.ts` (fetch wrapper com base URL + Authorization).
- [ ] Tratar erros (401/403/timeout/rede).
- [ ] Expor funções tipadas (health, sessions, messages etc.).

### Critério de pronto
- Nenhuma tela chama `fetch` direto com URL/token espalhado.

---

## 3. Sessões reais

**Objetivo:** substituir `MOCK_SESSIONS` por sessões reais.

### Passos
- [ ] Criar hook `useSessions()`.
- [ ] Buscar sessões do gateway.
- [ ] Mapear status/ícones para o UI existente.
- [ ] Manter fallback vazio/erro com estado claro.

---

## 4. Chat real

**Objetivo:** mensagens reais (histórico + envio + resposta).

### Passos
- [ ] Conectar chat ao endpoint/socket real.
- [ ] Carregar histórico real.
- [ ] Enviar mensagem e receber resposta/stream.
- [ ] Tratar estado de digitação/erro/reconexão.

---

## 5. Terminal real

**Objetivo:** executar/comandar via gateway e mostrar saída real.

### Passos
- [ ] Conectar terminal ao socket/canal real.
- [ ] Exibir stdout/stderr/status real.
- [ ] Ações de limpar/reconectar.

---

## 6. Voz, status e tarefas reais

**Objetivo:** remover mocks da Home/voz.

### Passos
- [ ] Status do sistema (gateway/model/latência) real.
- [ ] Tarefa ativa real.
- [ ] Preview de terminal real.
- [ ] Fluxo de voz integrado ao backend real.

---

## 7. Fallback offline e polish

**Objetivo:** app resiliente.

### Passos
- [ ] Estados de loading/erro/vazio consistentes.
- [ ] Fallback mock opcional apenas em dev (ou desligado por padrão).
- [ ] Testes manuais (Expo Go + development build).
- [ ] Lint/typecheck/build EAS.

---

## Notas técnicas

- Fonte de verdade de conexão: `SecureStore` + contexto de auth.
- Não commitar tokens/segredos.
- Manter compatibilidade com Expo Router e builds EAS (evitar imports nativos no topo sem guard).
