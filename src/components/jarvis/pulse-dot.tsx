import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useMotion } from '@/lib/motion';

type Props = {
  color?: string;
  size?: number;
  active?: boolean;
};

export function PulseDot({ color = '#48E0A4', size = 5, active = true }: Props) {
  const { reduced } = useMotion();
  const progress = useSharedValue(0);
  const breathe = useSharedValue(0);

  useEffect(() => {
    if (!active || reduced) {
      progress.value = 0;
      breathe.value = 0;
      return;
    }

    progress.value = withRepeat(
      withTiming(1, { duration: 1700, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
    breathe.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [active, reduced, progress, breathe]);

  const halo = useAnimatedStyle(() => ({
    opacity: (1 - progress.value) * 0.55,
    transform: [{ scale: 1 + progress.value * 2.4 }],
  }));

  const core = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + interpolate(breathe.value, [0, 1], [0, 0.18]) }],
    opacity: interpolate(breathe.value, [0, 1], [0.85, 1]),
  }));

  const box = size * 3;

  return (
    <View style={{ width: box, height: box }} className="items-center justify-center">
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
          halo,
        ]}
      />
      <Animated.View
        style={[
          { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
          core,
        ]}
      />
    </View>
  );
}
