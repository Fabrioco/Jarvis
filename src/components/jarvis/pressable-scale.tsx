import { Pressable, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { SPRING_PRESS, SPRING_SOFT, useMotion } from '@/lib/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = PressableProps & {
  className?: string;
  scaleTo?: number;
};

/** Pressable com feedback de escala por mola (desligado em movimento reduzido). */
export function PressableScale({
  scaleTo = 0.98,
  onPressIn,
  onPressOut,
  style,
  ...props
}: Props) {
  const { reduced } = useMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...props}
      style={[animatedStyle, style]}
      onPressIn={(event) => {
        if (!reduced) {
          scale.set(withSpring(scaleTo, SPRING_PRESS));
        }
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        if (!reduced) {
          scale.set(withSpring(1, SPRING_SOFT));
        }
        onPressOut?.(event);
      }}
    />
  );
}
