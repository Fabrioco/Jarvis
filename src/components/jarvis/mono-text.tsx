import { Text, type TextProps } from 'react-native';

import { MONO_FONT } from './theme';

/** Texto técnico com uma família monoespaçada válida em cada plataforma. */
export function MonoText({ className, style, ...props }: TextProps & { className?: string }) {
  return <Text {...props} className={className} style={[{ fontFamily: MONO_FONT }, style]} />;
}