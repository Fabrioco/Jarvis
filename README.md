# Jarvis

Stream deck, terminal e assistente de voz para enviar comandos ao **OpenCode** direto do celular.

> **Status:** esqueleto visual com dados mockados. Ainda não existe integração real com o OpenCode, OmniRoute ou captura de áudio.

---

## Sobre o projeto

O Jarvis é um app mobile pensado para ser o controle remoto do seu ambiente de desenvolvimento. A ideia é simples: em vez de voltar ao computador para digitar um comando, você abre o app no celular, toca em um botão do stream deck e envia a instrução para o OpenCode que está rodando na sua máquina.

O projeto nasceu como um protótipo de interface para validar a experiência antes de implementar a parte funcional. Nesta versão, todas as telas estão prontas e populadas com dados simulados — nenhuma requisição é feita e nenhum comando é executado de verdade.

### Conceito

- **Stream deck** — atalhos grandes para as ações mais usadas (conversar, terminal, voz, ajustes).
- **Chat** — conversa com o agente, com mensagens, chamadas de ferramenta e timestamps.
- **Terminal** — acompanhamento de uma sessão local, com saída colorida por tipo (comando, saída, sucesso, erro).
- **Voz** — interface de comando por fala, com transcrição e sugestões (apenas visual por enquanto).

---

## Estado atual

| Área | Situação |
| --- | --- |
| Navegação entre telas | Funcionando |
| Layout e tema escuro | Funcionando |
| Dados mockados | Funcionando |
| Envio de mensagem no chat | Simulado (resposta fake após 900 ms) |
| Comandos no terminal | Simulados (eco local, sem execução) |
| Captura de voz | Não implementada |
| Integração com OpenCode / OmniRoute | Não implementada |
| Persistência de sessões | Não implementada |

---

## Stack

- **Expo SDK 58** com **Expo Router** (rotas baseadas em arquivos)
- **React Native 0.88** + **React 19**
- **NativeWind 4** (Tailwind CSS 3) para estilização
- **TypeScript 6**
- **React Native Reanimated 4** + **Worklets**
- **@expo/vector-icons** (Ionicons)

---

## Telas

| Rota | Tela | Descrição |
| --- | --- | --- |
| `/jarvis` | Home | Status do gateway/modelo/latência, deck 2×2 e sessões recentes |
| `/jarvis/chat` | Conversa | Histórico de mensagens, bolhas de ferramenta e resposta simulada |
| `/jarvis/terminal` | Terminal | Sessão OpenCode simulada com comandos e saída tipada |
| `/jarvis/voice` | Voz | Onda de áudio, transcrição simulada e sugestões de comando |
| `/jarvis/settings` | Ajustes | Gateway, modelo, token, voz e versão (valores mockados) |

O layout raiz (`src/app/_layout.tsx`) importa o CSS global e configura o `Stack`. O layout de `/jarvis` registra as cinco telas.

---

## Estrutura de pastas

```text
jarvis-app/
├── src/
│   ├── app/                    # rotas do Expo Router
│   │   ├── _layout.tsx         # Stack raiz + import do global.css
│   │   └── jarvis/
│   │       ├── _layout.tsx     # Stack interno do Jarvis
│   │       ├── index.tsx       # home / stream deck
│   │       ├── chat.tsx
│   │       ├── terminal.tsx
│   │       ├── voice.tsx
│   │       └── settings.tsx
│   ├── components/jarvis/      # componentes reutilizáveis
│   │   ├── deck-button.tsx
│   │   ├── message-bubble.tsx
│   │   ├── message-input.tsx
│   │   ├── screen.tsx
│   │   ├── terminal-window.tsx
│   │   └── voice-wave.tsx
│   ├── lib/
│   │   ├── jarvis.ts           # botões do deck e tema
│   │   └── mock-data.ts        # todos os dados simulados
│   └── global.css              # entrada do Tailwind/NativeWind
├── assets/
├── app.json                    # config Expo (scheme, plugins, ícones)
├── babel.config.js             # preset Expo + NativeWind
├── metro.config.js             # withNativeWind
├── tailwind.config.js          # tema (cores, fontes)
├── eslint.config.js
├── nativewind-env.d.ts
└── tsconfig.json
```

---

## Dados mockados

Tudo que aparece nas telas vem de **`src/lib/mock-data.ts`**:

- `MOCK_STATUS` — OmniRoute online, modelo `free`, latência de 42 ms.
- `MOCK_SESSIONS` — sessões recentes com projeto, horário e status (`ativa`, `concluída`, `falhou`).
- `MOCK_MESSAGES` — conversa de exemplo sobre o login do FilaDoDia, incluindo chamadas de ferramenta (`read`, `bun test`).
- `MOCK_REPLY` — resposta usada quando você envia uma mensagem no chat.
- `MOCK_TERMINAL_LINES` — sessão OpenCode simulada com linhas dos tipos `command`, `output`, `success`, `error` e `muted`.
- `MOCK_VOICE_TRANSCRIPT` e `MOCK_VOICE_SUGGESTIONS` — diálogo e sugestões da tela de voz.

Para mudar o conteúdo do protótipo, basta editar esse arquivo — as telas consomem os dados diretamente.

Os botões do deck ficam em **`src/lib/jarvis.ts`** (`JARVIS_DECK_BUTTONS`), com rótulo, descrição, ícone e rota.

---

## Design

Tema escuro inspirado em terminal:

- Fundo `slate-950` (`#020617`)
- Azul `brand` (`#60b8fa` como destaque)
- Verde `emerald` para sucesso
- Vermelho `rose` para erro
- Fonte monoespaçada em detalhes técnicos (timestamps, status, terminal)

A paleta e as fontes estão em `tailwind.config.js`. Os componentes usam classes utilitárias via NativeWind.

---

## Como rodar

### Pré-requisitos

- Node.js 20+
- npm
- [Expo Go](https://expo.dev/go) no celular (ou emulador Android/iOS)

### Instalação

```bash
cd jarvis-app
npm install --legacy-peer-deps
```

> O `--legacy-peer-deps` é necessário por causa de um conflito de peer dependencies entre `expo-router` e seus pacotes Radix (`react` 19.3.0 vs `react-dom` 19.3.1).

### Desenvolvimento

```bash
npx expo start
```

Para acessar pelo celular em outra rede, use o tunnel:

```bash
npx expo start --tunnel --clear
```

> Use apenas `--tunnel`. Não passe `ngrok` como argumento — ele não é uma opção válida e vira um argumento posicional.

Depois escaneie o QR code com o Expo Go. O app abre direto em `/jarvis`.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Inicia o servidor Expo |
| `npm run android` | Abre no Android |
| `npm run ios` | Abre no iOS |
| `npm run web` | Abre no navegador |
| `npm run lint` | Roda o ESLint (`expo lint`) |
| `npm run typecheck` | Verifica os tipos (`tsc --noEmit`) |

### Verificações

```bash
npm run typecheck
npm run lint
npx expo export --platform android   # valida o bundle de produção
npx expo-doctor                      # valida dependências e config
```

---

## Notas técnicas

- A entrada do app é `expo-router/entry`; não existe `App.tsx`.
- O NativeWind 4 exige `metro.config.js` com `withNativeWind`, um `src/global.css` importado no layout raiz e `jsxImportSource: 'nativewind'` no Babel.
- O `app.json` define `"scheme": "jarvis"`, necessário para o `expo-linking`/`expo-router` em builds de produção.
- As versões de `react-native-reanimated` (4.7.1) e `react-native-worklets` (0.13.0) seguem o que o SDK 58 espera.
- O TypeScript está fixado em `~6.0.3` porque o `typescript-eslint` do Expo ainda não suporta TS 7.
- Este é um projeto independente; não faz parte do repositório FilaDoDia.

---

## Roadmap

- [x] Estrutura Expo + Expo Router
- [x] Tema escuro com NativeWind
- [x] Stream deck, chat, terminal, voz e ajustes (UI)
- [x] Dados mockados em todas as telas
- [ ] Conectar ao OmniRoute / OpenCode (HTTP ou WebSocket)
- [ ] Chat real com streaming de resposta
- [ ] Terminal real com sessões e histórico
- [ ] Comandos de voz (captura + transcrição)
- [ ] Stream deck configurável pelo usuário
- [ ] Persistência local de conversas e sessões
- [ ] Notificações quando um comando terminar

---

## Licença

Uso pessoal. Veja `LICENSE`.
