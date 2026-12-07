import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useMotion } from '@/lib/motion';
import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from './theme';

import { MOCK_STATUS, type JarvisStatus } from '@/lib/mock-data';

import { MonoText } from './mono-text';
import { PulseDot } from './pulse-dot';

const TONE_KEY: Record<JarvisStatus['tone'], keyof typeof SEMANTIC_HEX.light> = {
  success: 'success',
  accent: 'accent',
  muted: 'fg-muted',
  danger: 'danger',
};

const ICONS: Record<string, string> = {
  gateway: 'git-network-outline',
  model: 'cube-outline',
  latency: 'pulse-outline',
};

const LABELS: Record<string, string> = {
  gateway: 'Gateway',
  model: 'Modelo',
  latency: 'Latência',
};

export function SystemStatus() {
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];
  const breathe = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      breathe.value = 0;
      return;
    }
    breathe.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [breathe, reduced]);

  const topGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0, 1], [0.15, 0.45]),
  }));

  return (
    <View className="rounded-2xl border border-border bg-surface overflow-hidden">
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: 16,
            right: 16,
            top: 0,
            height: 1,
            backgroundColor: hex.success,
          },
          topGlowStyle,
        ]}
      />
      <View className="flex-row">
        {MOCK_STATUS.map((item, index) => {
          const colorKey = TONE_KEY[item.tone];
          const color = hex[colorKey];
          const label = LABELS[item.id] ?? item.label;
          const value = item.id === 'latency' ? item.value : item.value.toUpperCase();

          return (
            <View
              key={item.id}
              className="flex-1 px-3 py-3"
              style={index > 0 ? { borderLeftWidth: 1, borderLeftColor: hex.border } : undefined}
            >
              <View className="flex-row items-center gap-1.5">
                <Ionicons
                  name={ICONS[item.id] as any}
                  size={10}
                  color={color}
                  accessible={false}
                />
                <MonoText
                  className="text-[8px] uppercase tracking-[0.16em] text-fg-muted"
                  numberOfLines={1}
                >
                  {label}
                </MonoText>
              </View>

              <View className="mt-1.5 flex-row items-center gap-1.5">
                {item.tone === 'success' ? (
                  <PulseDot size={4} color={color} />
                ) : (
                  <View className="h-1 w-1 rounded-full" style={{ backgroundColor: color }} />
                )}
                <MonoText className="text-[13px] font-semibold text-fg">{value}</MonoText>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
