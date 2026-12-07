import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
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

import { useMotion } from '@/lib/motion';

import { MonoText } from './mono-text';
import { PulseDot } from './pulse-dot';
import { useTheme } from '@/lib/theme';
import { SPRING_PRESS, SEMANTIC_HEX } from './theme';

type ActiveTask = {
  title: string;
  project: string;
  command: string;
  elapsed: string;
  status: 'running' | 'success' | 'error';
};

const MOCK_ACTIVE_TASK: ActiveTask = {
  title: 'Corrigir validação do login',
  project: 'FilaDoDia',
  command: 'bun test --watch',
  elapsed: '3m 42s',
  status: 'running',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ActiveTaskTicker() {
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  const statusConfig = {
    running: { color: hex.accent, label: 'EXECUTANDO', pulse: true },
    success: { color: hex.success, label: 'CONCLUÍDO', pulse: false },
    error: { color: hex.danger, label: 'ERRO', pulse: false },
  }[MOCK_ACTIVE_TASK.status];

  useEffect(() => {
    if (reduced || MOCK_ACTIVE_TASK.status !== 'running') {
      glow.value = 0;
      return;
    }
    glow.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [glow, reduced]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: interpolate(glow.value, [0, 1], [0, 0.18]),
  }));

  const liveGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glow.value, [0, 1], [0.35, 0.9]),
    transform: [{ scaleX: interpolate(glow.value, [0, 1], [0.7, 1]) }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Ver detalhes da tarefa: ${MOCK_ACTIVE_TASK.title}`}
      onPressIn={() => {
        if (!reduced) scale.set(withSpring(0.985, SPRING_PRESS));
      }}
      onPressOut={() => {
        if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
      }}
      className="rounded-xl border border-border bg-surface overflow-hidden"
      style={[
        {
          borderColor: hex.border,
          shadowColor: statusConfig.color,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 0 },
          elevation: 2,
        },
        cardStyle,
      ]}
    >
      <View className="flex-row items-center gap-3 p-3">
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center gap-1.5 overflow-hidden rounded-full px-1.5 py-0.5">
              <Animated.View
                pointerEvents="none"
                style={[
                  {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                    backgroundColor: hex.accent + '18',
                    borderRadius: 999,
                  },
                  liveGlowStyle,
                ]}
              />
              <Ionicons name="terminal-outline" size={14} color={hex.accent} />
              <MonoText className="text-[9px] uppercase tracking-[0.14em]" style={{ color: hex.accent }}>
                LIVE
              </MonoText>
            </View>
            <PulseDot size={5} color={statusConfig.color} />
            <MonoText className="text-[9px] uppercase tracking-[0.14em]" style={{ color: statusConfig.color }}>
              {statusConfig.label}
            </MonoText>
          </View>
          <Text className="mt-1 text-[13px] font-medium text-fg" numberOfLines={1}>
            {MOCK_ACTIVE_TASK.title}
          </Text>
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <MonoText className="text-[8px] uppercase tracking-[0.14em] text-fg-muted">
              {MOCK_ACTIVE_TASK.project}
            </MonoText>
            <View className="h-[2px] w-[2px] rounded-full bg-fg-muted/50" />
            <MonoText className="text-[9px] font-mono tracking-[0.1em]" style={{ color: hex['fg-muted'] }}>
              {MOCK_ACTIVE_TASK.elapsed}
            </MonoText>
          </View>
        </View>

        <View className="flex-1 min-w-0 px-2 py-1.5 rounded-lg" style={{ backgroundColor: hex.accent + '12' }}>
          <MonoText className="text-[10px] text-fg" numberOfLines={1}>
            $ {MOCK_ACTIVE_TASK.command}
          </MonoText>
        </View>

        <Ionicons name="chevron-forward" size={18} color={hex['fg-muted']} />
      </View>
    </AnimatedPressable>
  );
}
