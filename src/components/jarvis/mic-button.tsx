import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useReducedMotion,
  Easing,
} from 'react-native-reanimated';

import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX, SPRING_PRESS } from '@/components/jarvis/theme';

type MicButtonProps = {
  listening: boolean;
  onPress: () => void;
  accessibilityLabel: string;
};

export function MicButton({ listening, onPress, accessibilityLabel }: MicButtonProps) {
  const reduced = useReducedMotion();
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];

  const scale = useSharedValue(1);
  const rippleRadius = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);

  const handlePressIn = () => {
    if (!reduced) {
      scale.value = withSpring(0.88, SPRING_PRESS);
      rippleRadius.value = withTiming(60, { duration: 300, easing: Easing.out(Easing.cubic) });
      rippleOpacity.value = withTiming(0.35, { duration: 100 });
    } else {
      scale.value = 0.92;
    }
  };

  const handlePressOut = () => {
    if (!reduced) {
      scale.value = withSpring(1, SPRING_PRESS);
      rippleOpacity.value = withTiming(0, { duration: 250 });
      rippleRadius.value = withTiming(0, { duration: 200 });
    } else {
      scale.value = 1;
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    width: rippleRadius.value * 2,
    height: rippleRadius.value * 2,
    borderRadius: rippleRadius.value,
    borderWidth: 3,
    borderColor: listening ? hex.danger : hex.accent,
    opacity: rippleOpacity.value,
    transform: [
      { translateX: -rippleRadius.value },
      { translateY: -rippleRadius.value },
    ],
  }));

  const bgColor = listening ? hex.danger : hex.accent;
  const iconName = listening ? 'mic-off-outline' : 'mic-outline';

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: listening }}
      className="h-20 w-20 items-center justify-center rounded-full"
      style={{ backgroundColor: bgColor }}
    >
      {/* Ripple effect */}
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

      <Animated.View style={animatedStyle}>
        <Ionicons name={iconName} size={28} color="#FFFFFF" />
      </Animated.View>
    </Pressable>
  );
}