import { Text, type TextProps } from 'react-native';

export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';

const SANS: Record<TextWeight, string> = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

const MONO: Record<TextWeight, string> = {
  regular: 'JetBrainsMono_400Regular',
  medium: 'JetBrainsMono_500Medium',
  semibold: 'JetBrainsMono_500Medium',
  bold: 'JetBrainsMono_500Medium',
};

type Props = TextProps & {
  weight?: TextWeight;
  mono?: boolean;
};

/**
 * Texto com Inter por padrão e JetBrains Mono quando `mono`.
 * O React Native exige o nome exato de cada peso, por isso a família é
 * resolvida aqui em vez de depender de `fontWeight`.
 */
export function AppText({ weight = 'regular', mono = false, style, ...props }: Props) {
  const family = mono ? MONO[weight] : SANS[weight];

  return <Text {...props} style={[{ fontFamily: family }, style]} />;
}

export function MonoText(props: Omit<Props, 'mono'>) {
  return <AppText mono {...props} />;
}
