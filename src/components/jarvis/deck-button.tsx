import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/lib/theme';
import { useMotion } from '@/lib/motion';
import { SEMANTIC_HEX, alpha, SPRING_PRESS } from './theme';

import type { JarvisDeckButton } from '@/lib/jarvis';

import { MonoText } from './mono-text';
import { PulseDot } from './pulse-dot';

type BadgeType = 'pulse' | 'count' | 'recording' | 'none';

type BadgeProps = {
  type: BadgeType;
  count?: number;
  color?: string;
};

type Props = {
  button: JarvisDeckButton;
  accent: string;
  index: number;
  onPress: (id: string) => void;
  badge?: BadgeProps;
};

function Badge({ type, count, color }: BadgeProps) {
  if (type === 'none') return null;

  if (type === 'pulse') {
    return <PulseDot size={5} color={color} />;
  }

  if (type === 'count') {
    return (
      <View
        className="flex-row items-center justify-center min-w-[16px] h-4 px-1.5 rounded-full"
        style={{ backgroundColor: color }}
      >
        <Text className="text-[9px] font-semibold" style={{ color: '#FFFFFF' }}>
          {count && count > 9 ? '9+' : count}
        </Text>
      </View>
    );
  }

  if (type === 'recording') {
    return (
      <View className="flex-row items-center gap-1">
        <PulseDot size={4} color={color} />
        <MonoText className="text-[7px] uppercase tracking-[0.1em]" style={{ color }}>
          REC
        </MonoText>
      </View>
    );
  }

  return null;
}

export function DeckButton({ button, accent, index, onPress, badge }: Props) {
  const { reduced } = useMotion();
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      glow.value = 0;
      return;
    }
    glow.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [glow, reduced]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + interpolate(glow.value, [0, 1], [0, 0.04]) }],
    opacity: interpolate(glow.value, [0, 1], [0.92, 1]),
  }));

  const cornerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glow.value, [0, 1], [0.45, 1]),
  }));

  const handlePressIn = () => {
    setPressed(true);
    if (!reduced) scale.set(withSpring(0.965, SPRING_PRESS));
  };

  const handlePressOut = () => {
    setPressed(false);
    if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
  };

  const badgeColor = badge?.color ?? accent;

  return (
    <Animated.View style={animatedStyle} className="flex-1">
      <Pressable
        onPress={() => onPress(button.id)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`${button.label}. ${button.description}`}
        accessibilityHint="Abre a tela correspondente"
        className="min-h-[124px] flex-1 overflow-hidden rounded-2xl border p-3.5"
        style={{
          borderColor: pressed ? alpha(accent, 0.5) : hex.border,
          backgroundColor: pressed ? alpha(accent, 0.08) : hex.surface,
        }}
      >
        <View className="flex-row items-start justify-between">
          <Animated.View
            className="h-10 w-10 items-center justify-center rounded-xl border"
            style={[
              {
                backgroundColor: alpha(accent, pressed ? 0.15 : 0.08),
                borderColor: alpha(accent, pressed ? 0.4 : 0.2),
              },
              iconGlowStyle,
            ]}
          >
            <Ionicons name={button.icon as any} size={19} color={accent} />
          </Animated.View>

          <View className="items-end">
            <MonoText className="text-[8px] tracking-[0.2em] text-fg-muted/60">
              {String(index + 1).padStart(2, '0')}
            </MonoText>
            <View
              className="mt-1.5 h-1 w-1 rounded-full"
              style={{ backgroundColor: alpha(accent, pressed ? 1 : 0.3) }}
            />
            {/* Micro-badge area */}
            {badge && (
              <View className="mt-2 flex-row items-end justify-end">
                <Badge type={badge.type} count={badge.count} color={badgeColor} />
              </View>
            )}
          </View>
        </View>

        <View className="mt-auto">
          <Text className="text-[12px] font-semibold uppercase tracking-[0.18em] text-fg">
            {button.id.toUpperCase()}
          </Text>
          <Text
            className="mt-1 text-[11px] leading-[15px] text-fg-secondary"
            numberOfLines={1}
          >
            {button.description}
          </Text>
        </View>

        <Animated.View
          pointerEvents="none"
          className="absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r"
          style={[{ borderColor: alpha(accent, pressed ? 0.55 : 0.25) }, cornerStyle]}
        />
      </Pressable>
    </Animated.View>
  );
}