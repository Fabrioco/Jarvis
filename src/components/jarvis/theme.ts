import { Platform } from 'react-native';

/**
 * Minimalist Light/Dark Theme
 * Semantic tokens mapped from NativeWind CSS variables.
 * Use the className utilities (bg-bg, text-fg, border-border, etc.) instead of these constants.
 * This file keeps only helpers and motion constants.
 */

/**
 * O React Native não resolve listas de fallback de fonte (como no CSS).
 * Por isso usamos um nome válido por plataforma em vez de `font-mono` do Tailwind.
 */
export const MONO_FONT =
  Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }) ?? 'monospace';

/** Motion constants per spec */
export const SPRING_SOFT = { damping: 18, stiffness: 180 } as const;
export const SPRING_PRESS = { damping: 15, stiffness: 400, mass: 0.9 } as const;
export const DURATION_FAST = 150;
export const DURATION_BASE = 220;
export const DURATION_SLOW = 360;
export const STAGGER = 40;

/** Semantic color hex values for both themes - for use with alpha() in inline styles */
export const SEMANTIC_HEX = {
  light: {
    accent: '#2563EB',
    fg: '#111111',
    success: '#15803D',
    'fg-muted': '#71717A',
    danger: '#DC2626',
    warning: '#B45309',
    primary: '#111111',
    border: '#E4E4E7',
    surface: '#F4F4F5',
    bg: '#FFFFFF',
  },
  dark: {
    accent: '#60A5FA',
    fg: '#FAFAFA',
    success: '#4ADE80',
    'fg-muted': '#8B8B94',
    danger: '#F87171',
    warning: '#FBBF24',
    primary: '#FAFAFA',
    border: '#27272A',
    surface: '#18181B',
    bg: '#09090B',
  },
} as const;

/** Accent colors for deck buttons - semantic keys resolved at runtime via theme */
export const DECK_ACCENTS: Record<string, keyof typeof SEMANTIC_HEX.light> = {
  chat: 'accent',
  terminal: 'fg',
  voice: 'success',
  settings: 'fg-muted',
};

/** Adiciona transparência a um hex (#RGB ou #RRGGBB). */
export function alpha(hex: string, opacity: number): string {
  const raw = hex.replace('#', '');
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((char) => char + char)
          .join('')
      : raw;

  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

/** Helper to get a color value from the semantic palette - for use in inline styles */
export const SEMANTIC_COLORS = {
  bg: 'var(--color-bg)',
  surface: 'var(--color-surface)',
  border: 'var(--color-border)',
  fg: 'var(--color-fg)',
  'fg-secondary': 'var(--color-fg-secondary)',
  'fg-muted': 'var(--color-fg-muted)',
  primary: 'var(--color-primary)',
  'on-primary': 'var(--color-on-primary)',
  accent: 'var(--color-accent)',
  success: 'var(--color-success)',
  danger: 'var(--color-danger)',
  warning: 'var(--color-warning)',
} as const;
