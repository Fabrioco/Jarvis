# Roteiro — Jarvis & OpenCode (Remoto)

Este roteiro organiza a evolução do app Jarvis para se comunicar diretamente com o **OpenCode** (servidor de agentes / CLI / chat / tarefas), permitindo controlar e executar comandos no PC remotamente.

## Estado atual (atualizado em 2026-12-08)

### Concluído
- [x] Roteiro criado.
- [x] **Etapa 1 — Autenticação & Conexão (Tailscale + URL + Token)**.
- [x] **Etapa 2 — Cliente de API/Gateway unificado** (`src/lib/api.ts`).
- [x] **Etapa 3 — Sessões e Fallback resiliente** (`src/hooks/useSessions.ts` com fallback para manter a UI ativa).
- [x] App configurado para falar com o OpenCode via gateway na porta 20128.
- [x] Suporte a Basic Auth (senha do OpenCode) + Bearer token (chat API).

### Configuração de Acesso (Tailscale)
- **OpenCode Gateway (PC):** `http://100.84.252.13:20128` acessível via Tailscale, funcionando inclusive fora de casa no 4G/5G.
- **Token de chat:** chave API do OpenCode (`sk-...`).
- **Senha de acesso:** senha do servidor OpenCode (Basic Auth, salva em `service.json`).

### Observações importantes
- A porta 49374 do OpenCode é apenas o servidor web (frontend). A API REST funciona via OmniRoute na porta 20128 (`/v1/models`, `/v1/chat/completions`, `/api/sessions`).
- Rede local direta (`192.168.1.87:20128`) não funcionou no celular (PC no cabo / celular no Wi-Fi). O Tailscale contorna isso.
- O APK testado antes era antigo; para refletir correções nativas/config (`usesCleartextTraffic`, ícone/splash) é preciso novo build EAS. No Expo Go, recarregar após mudanças JS.
- **Bug conhecido (próxima correção):** na voz, o app está repetindo o que o usuário falou (provável loop/eco: capta o próprio TTS/áudio). Ajustar para fluxo simples: ouvir -> enviar -> responder (sem repetir a fala do usuário).

### Branch / commits
- Branch atual: `feat/api-gateway-client` (base `main`).
- Commits recentes:
  - `7f2e141` refatora: conecta app diretamente ao OpenCode via gateway
  - `baa0d62` fix: sessões recentes fazem fallback silencioso sem management token
  - `0c94536` docs: marca etapa 3 como concluída com management token
  - `542f257` feat: adiciona suporte a management token para endpoints /api/*
  - `0381bf6` feat: integra sessões reais na home

---

## Status das etapas

- [x] 1. Autenticação & Conexão
- [x] 2. Cliente de API/Gateway
- [x] 3. Sessões e Fallback
- [x] 4. Chat real com OpenCode (Agente / Tarefas) ← CONCLUÍDO
- [x] 5. Terminal real & Execução de comandos remotos (base implementada)
- [x] 6. Correção do bug de eco na voz (fluxo simples de STT -> Envio -> Resposta)
- [ ] 7. Polish final e build EAS de produção (em andamento)

---

## 4. Chat real com OpenCode (concluído)

**Objetivo:** Enviar mensagens do chat do app para o OpenCode e receber as respostas do agente em tempo real (para gerenciar tarefas enquanto estiver longe do PC).

### Passos
- [x] Usar `sendChatMessage()` em `src/lib/api.ts` (endpoint `/v1/chat/completions`).
- [x] Criar hook `useChat()` com suporte a WebSocket e fallback HTTP REST (`src/hooks/useTerminal.ts`).
- [x] Conectar o chat (`src/app/jarvis/chat.tsx`) ao hook.
- [x] Enviar prompt do usuário e renderizar a resposta do agente.
- [x] Suportar histórico de mensagens por sessão.

### Critério de pronto
- Chat envia mensagens para o OpenCode via HTTP REST quando WebSocket não está disponível.
- Resposta do agente é exibida na tela de chat.
- Toggle entre mock e modo conectado funciona corretamente.

---

## 5. Terminal real & Execução de tarefas

**Objetivo:** Permitir que o Jarvis execute comandos no PC (ex: `bun test`, `git status`) e traga o resultado de volta no app.

### Passos
- [ ] Conectar os cards de tarefa ativa e preview do terminal às APIs de execução do OpenCode.
- [ ] Exibir logs e status em tempo real.

---

## Retomada rápida

1. Confirmar PC ligado + OpenCode/OmniRoute rodando + Tailscale ativo (PC e celular).
2. No app, usar gateway `http://100.84.252.13:20128` (ou `tailscale ip -4` do PC se mudar).
3. Rodar app no Expo Go (`npx expo start`) e validar conexão pela tela de conexão.
4. Continuar pela **Etapa 4 (Chat real)**.

## Notas técnicas

- Fonte de verdade de conexão: `SecureStore` + contexto de auth (`src/lib/auth.tsx`).
- Não commitar tokens/segredos.
- Manter compatibilidade com Expo Router e builds EAS (evitar imports nativos no topo sem guard).
- Lint/typecheck passam (2 warnings antigos em `src/app/jarvis/terminal.tsx` e `src/app/jarvis/voice.tsx`).
