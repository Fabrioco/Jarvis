# Roteiro — Dados reais no Jarvis

Este roteiro organiza a migração do app (hoje com mocks) para dados reais do gateway OpenCode/OmniRoute.

## Estado atual (atualizado em 2026-12-07)

### Concluído nesta sessão
- [x] Roteiro criado.
- [x] **Etapa 1 — Autenticação (base implementada)**.
- [x] Correção de conexão/teste de gateway:
  - OmniRoute configurado para escutar na rede (`~/.omniroute/.env`: `OMNIROUTE_SERVER_HOST=0.0.0.0`) e serviço reiniciado.
  - Teste de conexão no app passou a usar `/api/health` (fallback `/health` / `/v1/models`) e envia `Authorization` + header `bypass-tunnel-reminder` (compatível com túnel).
  - `app.json`: `android.usesCleartextTraffic=true` (necessário para HTTP em build APK).
- [x] Correção de abertura do app (build/EAS): rota inicial explícita (`src/app/index.tsx` com redirect), `+not-found`, e splash/ícone do app configurados.
- [x] Tailscale configurado e validado (funcionou).

### Configuração de acesso (validada)
- **Gateway (OmniRoute):** rodando no PC em `0.0.0.0:20128` (acessível na rede/Tailscale).
- **URL para usar no app (Tailscale):** `http://100.84.252.13:20128`
- **Health check:** `http://100.84.252.13:20128/api/health` (ou via túnel quando usado) deve retornar `{"status":"ok"...}`.
- **Token:** chave API do OmniRoute (`sk-...`) configurada no app (não commitar).
- **Uso fora de casa:** funciona pelo Tailscale desde que o PC esteja ligado/com internet e Tailscale ativo no PC e no celular (mesma conta).

### Observações importantes
- Rede local direta (`192.168.1.87:20128`) **não funcionou** no celular porque o PC está no cabo e o celular no Wi-Fi (isolamento/rede separada). O Tailscale contorna isso.
- O túnel `localtunnel` foi apenas teste temporário (URL muda/cai). Preferir Tailscale.
- O APK testado antes era antigo; para refletir correções nativas/config (`usesCleartextTraffic`, ícone/splash) é preciso **novo build EAS**. No Expo Go, recarregar após mudanças JS.
- **Bug conhecido (próxima correção):** na voz, o app está repetindo o que o usuário falou (provável loop/eco: capta o próprio TTS/áudio). Ajustar para fluxo simples: ouvir -> enviar -> responder (sem repetir a fala do usuário).

### Branch / commits
- Branch atual: `feat/auth-conexao-gateway` (base `main`), working tree limpo no momento desta atualização.
- Commits:
  - `14b21b6` feat: adiciona ícone e splash do app
  - `b1eda14` feat: adiciona provider de autenticação
  - `34eccbf` feat: adiciona redirecionamento inicial por autenticação
  - `1ba2a4a` refatora: usa conexão unificada nos hooks
  - `3e6904c` feat: melhora ajustes e teste de conexão

## Status das etapas

- [x] Criar roteiro
- [x] 1. Autenticação (base implementada)
- [x] 2. Cliente de API/gateway (base implementada)
- [x] 3. Sessões reais (concluído)
- [ ] 4. Chat real
- [ ] 5. Terminal real
- [ ] 6. Voz/status/tarefas reais
- [ ] 7. Fallback offline e polish

---

## 1. Autenticação (concluída - base)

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
- [x] Atualizar hooks (`useVoice`, `useTerminal`) para ler conexão da auth/storage unificada.
- [x] Atualizar tela de Ajustes com ação de “Desconectar/limpar token”.
- [x] Validar conexão real no celular via Tailscale.

### Critério de pronto
- App abre na tela de conexão quando não há token.
- Salvar gateway+token leva para a Home.
- Token/gateway usados pelos sockets/requests são os mesmos salvos nos Ajustes.
- Logout limpa credenciais e volta para conexão.

---

## 2. Cliente de API/gateway (concluída - base)

**Objetivo:** centralizar chamadas HTTP ao gateway.

### Passos
- [x] Criar `src/lib/api.ts` (fetch wrapper com base URL + Authorization + timeout).
- [x] Tratar erros (401/403/timeout/rede) com tipo de erro padronizado.
- [x] Expor funções tipadas (health, sessions, messages etc.) *(sessions/messages provisórios; validar na etapa 3/4)*.
- [x] Reaproveitar o cliente no teste de conexão (connect/settings) para evitar duplicação.

### Critério de pronto
- Nenhuma tela chama `fetch` direto com URL/token espalhado.

---

## 3. Sessões reais (concluído)

**Objetivo:** substituir `MOCK_SESSIONS` por sessões reais.

### Passos
- [x] Criar hook `useSessions()`.
- [x] Buscar sessões do gateway via `GET /api/sessions`.
- [x] Mapear status/ícones para o UI existente.
- [x] Manter fallback vazio/erro com estado claro.
- [x] Corrigir autenticação: endpoints `/api/*` exigem **management token** separado do token de chat. Adicionado `managementToken` ao contexto de auth (`src/lib/auth.tsx`), cliente de API (`src/lib/api.ts`), tela de conexão (`src/app/connect.tsx`) e ajustes (`src/app/jarvis/settings.tsx`). Management token padrão: `sk_omniroute`.

### Critério de pronto
- A lista de sessões na Home mostra dados reais do gateway.
- Filtros continuam funcionando com os dados reais.
- Estado de carregamento e erro visíveis.
- Endpoints `/api/*` usam management token; endpoints `/v1/*` usam token de chat.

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
- [ ] Corrigir bug da voz (não repetir fala do usuário / evitar loop de áudio).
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

## Retomada rápida (amanhã)

1. Confirmar PC ligado + OmniRoute rodando + Tailscale ativo (PC e celular).
2. No app, usar gateway `http://100.84.252.13:20128` (ou `tailscale ip -4` do PC se mudar).
3. Rodar app no Expo Go (`npx expo start`) e validar `/api/health` pela tela de conexão.
4. Continuar pela **Etapa 4 (Chat real)**.
5. Depois atacar o bug da voz (repetição/eco) antes de integrar voz real.

## Notas técnicas

- Fonte de verdade de conexão: `SecureStore` + contexto de auth (`src/lib/auth.tsx`).
- Não commitar tokens/segredos.
- Manter compatibilidade com Expo Router e builds EAS (evitar imports nativos no topo sem guard).
- Lint/typecheck atuais passam (2 warnings antigos em `src/app/jarvis/terminal.tsx` e `src/app/jarvis/voice.tsx`).
