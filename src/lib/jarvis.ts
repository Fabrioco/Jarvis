export type JarvisDeckButton = {
  id: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  route: string;
};

export const JARVIS_DECK_BUTTONS: JarvisDeckButton[] = [
  {
    id: 'chat',
    label: 'Conversar',
    description: 'Chat com o OpenCode',
    icon: 'chatbubble-ellipses-outline',
    color: 'brand-500',
    route: '/jarvis/chat',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    description: 'Sessão local',
    icon: 'terminal-outline',
    color: 'brand-600',
    route: '/jarvis/terminal',
  },
  {
    id: 'voice',
    label: 'Voz',
    description: 'Comandos falados',
    icon: 'mic-outline',
    color: 'emerald-500',
    route: '/jarvis/voice',
  },
  {
    id: 'settings',
    label: 'Ajustes',
    description: 'Conexão e modelo',
    icon: 'settings-outline',
    color: 'slate-500',
    route: '/jarvis/settings',
  },
];

export const JARVIS_THEME = {
  bg: 'bg-slate-950',
  panel: 'bg-slate-900/80 backdrop-blur-md border border-slate-800/60',
  text: 'text-slate-100',
  muted: 'text-slate-400',
  accent: 'text-brand-400',
  success: 'text-emerald-400',
  danger: 'text-rose-400',
} as const;
