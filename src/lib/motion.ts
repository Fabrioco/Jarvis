import { FadeIn, FadeInDown, LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { usePreferences } from './preferences';

/** Durações em milissegundos. */
export const DURATION = {
  fast: 150,
  base: 220,
  slow: 360,
} as const;

/** Mola suave para transições de layout/entradas. */
export const SPRING_SOFT = {
  damping: 18,
  stiffness: 180,
} as const;

/** Mola de toque, um pouco mais firme. */
export const SPRING_PRESS = {
  damping: 15,
  stiffness: 400,
  mass: 0.9,
} as const;

/** Intervalo entre itens de uma entrada em cascata. */
export const STAGGER = 40;

export const LAYOUT_TRANSITION = LinearTransition.springify()
  .damping(SPRING_SOFT.damping)
  .stiffness(SPRING_SOFT.stiffness);

/**
 * Entrada padrão: deslocamento + fade. Com movimento reduzido, apenas fade.
 * As duas opções animam somente `opacity` e `transform`.
 */
export function entrance(delay: number, reduced: boolean) {
  if (reduced) {
    return FadeIn.delay(delay).duration(DURATION.base);
  }

  return FadeInDown.delay(delay)
    .duration(DURATION.slow)
    .springify()
    .damping(SPRING_SOFT.damping)
    .stiffness(SPRING_SOFT.stiffness);
}

/**
 * Combina a preferência do sistema com a opção "Reduzir animações" do app.
 */
export function useMotion() {
  const systemReduced = useReducedMotion();
  const { reduceAnimations } = usePreferences();
  const reduced = Boolean(systemReduced || reduceAnimations);

  return {
    reduced,
    entering: (delay = 0) => entrance(delay, reduced),
    layout: reduced ? undefined : LAYOUT_TRANSITION,
  };
}
