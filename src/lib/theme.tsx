import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useColorScheme, vars } from 'nativewind';

/**
 * Tokens semânticos da interface.
 *
 * Os valores são publicados como variáveis CSS do NativeWind no topo da árvore
 * (`vars()`), então as classes utilitárias (`bg-bg`, `text-fg`, etc.) trocam
 * automaticamente entre os temas claro e escuro.
 */
export const themes = {
  light: {
    bg: '#FFFFFF',
    surface: '#F4F4F5',
    border: '#E4E4E7',
    fg: '#111111',
    fgSecondary: '#52525B',
    fgMuted: '#71717A',
    primary: '#111111',
    onPrimary: '#FFFFFF',
    accent: '#2563EB',
    success: '#15803D',
    danger: '#DC2626',
    warning: '#B45309',
  },
  dark: {
    bg: '#09090B',
    surface: '#18181B',
    border: '#27272A',
    fg: '#FAFAFA',
    fgSecondary: '#A1A1AA',
    fgMuted: '#8B8B94',
    primary: '#FAFAFA',
    onPrimary: '#09090B',
    accent: '#60A5FA',
    success: '#4ADE80',
    danger: '#F87171',
    warning: '#FBBF24',
  },
} as const;

export type ThemeMode = keyof typeof themes;
export type ThemePreference = ThemeMode | 'system';
export type ThemeColors = (typeof themes)[ThemeMode];

type ThemeValue = {
  mode: ThemeMode;
  preference: ThemePreference;
  colors: ThemeColors;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  const mode: ThemeMode = colorScheme === 'dark' ? 'dark' : 'light';
  const colors = themes[mode];

  const style = useMemo(
    () =>
      vars({
        '--color-bg': colors.bg,
        '--color-surface': colors.surface,
        '--color-border': colors.border,
        '--color-fg': colors.fg,
        '--color-fg-secondary': colors.fgSecondary,
        '--color-fg-muted': colors.fgMuted,
        '--color-primary': colors.primary,
        '--color-on-primary': colors.onPrimary,
        '--color-accent': colors.accent,
        '--color-success': colors.success,
        '--color-danger': colors.danger,
        '--color-warning': colors.warning,
      }),
    [colors],
  );

  const value = useMemo<ThemeValue>(
    () => ({
      mode,
      preference,
      colors,
      setPreference: (next) => {
        setPreferenceState(next);
        setColorScheme(next);
      },
    }),
    [colors, mode, preference, setColorScheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={style} className="flex-1 bg-bg">
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme precisa estar dentro de ThemeProvider');
  }
  return value;
}
