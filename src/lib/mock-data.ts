export type JarvisMessageRole = 'user' | 'assistant' | 'tool';

export type JarvisMessage = {
  id: string;
  role: JarvisMessageRole;
  content: string;
  createdAt: string;
};

export const MOCK_MESSAGES: JarvisMessage[] = [
  {
    id: 'm1',
    role: 'assistant',
    content:
      'Bom dia, Fabrício. OmniRoute está online e o modelo free está pronto. O que vamos fazer hoje?',
    createdAt: '09:12',
  },
  {
    id: 'm2',
    role: 'user',
    content: 'Revisa o fluxo de login do FilaDoDia e me diz o que está faltando.',
    createdAt: '09:13',
  },
  {
    id: 'm3',
    role: 'tool',
    content: 'read src/app/(auth)/login.tsx · 214 linhas',
    createdAt: '09:13',
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      'Encontrei 3 pontos:\n\n1. Falta validação de e-mail no submit\n2. O botão não desabilita durante a requisição\n3. Erros da API não são exibidos ao usuário\n\nQuer que eu monte um plano de correção?',
    createdAt: '09:14',
  },
  {
    id: 'm5',
    role: 'user',
    content: 'Sim, mas antes roda os testes.',
    createdAt: '09:15',
  },
  {
    id: 'm6',
    role: 'tool',
    content: 'bun test · 24 passed · 0 failed · 3.2s',
    createdAt: '09:15',
  },
  {
    id: 'm7',
    role: 'assistant',
    content:
      'Tudo verde: 24 testes passando em 3,2s. Posso seguir com o plano de correção do login.',
    createdAt: '09:16',
  },
];

export const MOCK_REPLY =
  'Anotado. Nesta versão de demonstração eu apenas simulo a resposta — quando o OmniRoute estiver conectado, essa mensagem vai direto para o OpenCode.';

export type TerminalLineKind = 'command' | 'output' | 'success' | 'error' | 'muted';

export type TerminalLine = {
  id: string;
  kind: TerminalLineKind;
  text: string;
};

export const MOCK_TERMINAL_LINES: TerminalLine[] = [
  { id: 't1', kind: 'command', text: 'opencode run "resuma o fluxo de login do FilaDoDia"' },
  { id: 't2', kind: 'muted', text: 'lendo 12 arquivos · 4 diretórios' },
  { id: 't3', kind: 'success', text: 'sessão criada: ses_8f2c4a1d · omniroute/free' },
  { id: 't4', kind: 'output', text: 'O login usa e-mail + senha e valida no Supabase.' },
  { id: 't5', kind: 'output', text: 'Após autenticar, redireciona para /(tabs)/home.' },
  { id: 't6', kind: 'error', text: 'atenção: falta tratar erro 401 no formulário' },
  { id: 't7', kind: 'command', text: 'bun test' },
  { id: 't8', kind: 'success', text: '24 passed · 0 failed · 3.2s' },
  { id: 't9', kind: 'command', text: 'git status --short' },
  { id: 't10', kind: 'output', text: 'M src/app/(auth)/login.tsx' },
  { id: 't11', kind: 'output', text: '?? src/lib/validation.ts' },
  { id: 't12', kind: 'command', text: '' },
];

export type JarvisStatus = {
  id: string;
  label: string;
  value: string;
  tone: 'success' | 'accent' | 'muted' | 'danger';
};

export const MOCK_STATUS: JarvisStatus[] = [
  { id: 'gateway', label: 'OmniRoute', value: 'online', tone: 'success' },
  { id: 'model', label: 'Modelo', value: 'free', tone: 'accent' },
  { id: 'latency', label: 'Latência', value: '42 ms', tone: 'muted' },
];

export type JarvisSession = {
  id: string;
  title: string;
  project: string;
  time: string;
  status: 'ativa' | 'concluída' | 'falhou';
  icon: string;
};

export const MOCK_SESSIONS: JarvisSession[] = [
  {
    id: 's1',
    title: 'Corrigir validação do login',
    project: 'FilaDoDia',
    time: 'agora',
    status: 'ativa',
    icon: 'code-slash-outline',
  },
  {
    id: 's2',
    title: 'Configurar OmniRoute + free',
    project: 'jarvis-app',
    time: '2h',
    status: 'concluída',
    icon: 'server-outline',
  },
  {
    id: 's3',
    title: 'Revisar build Android',
    project: 'FilaDoDia',
    time: 'ontem',
    status: 'falhou',
    icon: 'bug-outline',
  },
];

export type VoiceEntry = {
  id: string;
  speaker: 'user' | 'assistant';
  text: string;
};

export const MOCK_VOICE_TRANSCRIPT: VoiceEntry[] = [
  {
    id: 'v1',
    speaker: 'user',
    text: 'Jarvis, manda o OpenCode rodar os testes do FilaDoDia.',
  },
  {
    id: 'v2',
    speaker: 'assistant',
    text: 'Rodando bun test no FilaDoDia… 24 testes passaram, nenhum falhou.',
  },
  {
    id: 'v3',
    speaker: 'user',
    text: 'Perfeito. Agora abre o chat com o resumo.',
  },
  {
    id: 'v4',
    speaker: 'assistant',
    text: 'Chat aberto com o resumo da sessão. Algo mais?',
  },
];

export const MOCK_VOICE_SUGGESTIONS = [
  'Rodar testes',
  'Status do OmniRoute',
  'Abrir terminal',
  'Resumir última sessão',
];
