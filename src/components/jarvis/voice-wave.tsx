import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  useDerivedValue,
  useReducedMotion,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from '@/components/jarvis/theme';

const BAR_HEIGHTS = [10, 18, 26, 34, 42, 34, 46, 30, 22, 38, 48, 36, 26, 40, 32, 20, 28, 16, 22, 12];
const BAR_COUNT = BAR_HEIGHTS.length;

type Props = {
  listening: boolean;
};

// Individual animated bar component to avoid hooks in map
function SoundBar({ baseHeight, index, listening, reduced, barProgress, hex }: {
  baseHeight: number;
  index: number;
  listening: boolean;
  reduced: boolean;
  barProgress: SharedValue<number>;
  hex: typeof SEMANTIC_HEX.light | typeof SEMANTIC_HEX.dark;
}) {
  const animatedHeight = useAnimatedStyle(() => {
    if (!listening || reduced) {
      return { height: Math.max(6, Math.round(baseHeight * 0.3)) };
    }
    const phaseOffset = (index / BAR_COUNT) * Math.PI * 2;
    const progress = barProgress.value;
    const wave = Math.sin(progress * Math.PI * 2 + phaseOffset);
    const minHeight = Math.max(6, Math.round(baseHeight * 0.3));
    const maxHeight = baseHeight;
    const height = minHeight + (maxHeight - minHeight) * (wave * 0.5 + 0.5);
    return { height };
  });

  return (
    <Animated.View
      style={animatedHeight}
      className={`w-1.5 rounded-full ${listening ? 'bg-primary' : 'bg-fg-muted'}`}
    />
  );
}

export function VoiceWave({ listening }: Props) {
  const reduced = useReducedMotion();
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];

  // Ripple animation - expands from center when starting to listen
  const rippleRadius = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);

  // Bar animation state
  const barPhase = useSharedValue(0);

  // Derived: listening state for ripple trigger
  const shouldRipple = useDerivedValue(() => listening);

  // Trigger ripple when listening starts
  useDerivedValue(() => {
    if (shouldRipple.value && !reduced) {
      rippleRadius.value = withTiming(120, { duration: 600, easing: Easing.out(Easing.cubic) });
      rippleOpacity.value = withTiming(0.4, { duration: 150 });
      // Fade out ripple
      rippleOpacity.value = withDelay(300, withTiming(0, { duration: 300 }));
    } else if (!shouldRipple.value) {
      rippleRadius.value = 0;
      rippleOpacity.value = 0;
    }
  }, [shouldRipple.value, reduced]);

  // Continuous bar animation when listening
  useDerivedValue(() => {
    if (listening && !reduced) {
      barPhase.value = withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sin) });
    } else {
      barPhase.value = 0;
    }
  }, [listening, reduced]);

  // Reset phase for smooth looping
  const barProgress = useDerivedValue(() => {
    if (!listening || reduced) return 0;
    return barPhase.value;
  }, [barPhase.value, listening, reduced]);

  const rippleStyle = useAnimatedStyle(() => ({
    width: rippleRadius.value * 2,
    height: rippleRadius.value * 2,
    borderRadius: rippleRadius.value,
    borderWidth: 2,
    borderColor: hex.primary,
    opacity: rippleOpacity.value,
    transform: [{ translateX: -rippleRadius.value }, { translateY: -rippleRadius.value }],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: listening ? 1.02 : 1 }],
  }));

  return (
    <Animated.View style={containerStyle} className="h-20 flex-row items-center justify-center gap-1.5 relative">
      {/* Ripple effect - centered behind bars */}
      <Animated.View
        style={[
          rippleStyle,
          {
            position: 'absolute',
            left: '50%',
            top: '50%',
            pointerEvents: 'none',
          },
        ]}
      />

      {/* Sound bars */}
      <View className="h-16 flex-row items-center justify-center gap-1.5">
        {BAR_HEIGHTS.map((baseHeight, i) => (
          <SoundBar
            key={i}
            baseHeight={baseHeight}
            index={i}
            listening={listening}
            reduced={reduced}
            barProgress={barProgress}
            hex={hex}
          />
        ))}
      </View>
    </Animated.View>
  );
}