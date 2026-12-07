import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useMotion } from '@/lib/motion';
import { SEMANTIC_HEX, SPRING_PRESS } from './theme';
import { useTheme } from '@/lib/theme';

import { MonoText } from './mono-text';

type TerminalPreview = {
  command: string;
  status: 'running' | 'success' | 'error';
  timeAgo: string;
};

const MOCK_TERMINAL_PREVIEW: TerminalPreview = {
  command: 'bun test --watch',
  status: 'running',
  timeAgo: 'há 2 min',
};

const STATUS_ICONS = {
  running: 'pulse-outline' as const,
  success: 'checkmark-circle-outline' as const,
  error: 'close-circle-outline' as const,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MiniTerminalPreview() {
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];
  const scale = useSharedValue(1);

  const statusConfig = {
    running: { color: hex.accent, icon: STATUS_ICONS.running, label: 'EXECUTANDO' },
    success: { color: hex.success, icon: STATUS_ICONS.success, label: 'SUCESSO' },
    error: { color: hex.danger, icon: STATUS_ICONS.error, label: 'ERRO' },
  }[MOCK_TERMINAL_PREVIEW.status];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Ver terminal: ${MOCK_TERMINAL_PREVIEW.command}`}
      onPressIn={() => {
        if (!reduced) scale.set(withSpring(0.985, SPRING_PRESS));
      }}
      onPressOut={() => {
        if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
      }}
      className="rounded-xl border border-border bg-surface overflow-hidden"
      style={[{ borderColor: hex.border }, animatedStyle]}
    >
      <View className="flex-row items-center gap-3 p-3">
        <View className="flex-row items-center gap-2">
          <Ionicons name="terminal-outline" size={16} color={hex.accent} />
          <MonoText className="text-[9px] uppercase tracking-[0.14em]" style={{ color: hex.accent }}>
            ÚLTIMO COMANDO
          </MonoText>
        </View>

        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-1.5">
            <Ionicons name={statusConfig.icon} size={12} color={statusConfig.color} />
            <MonoText className="text-[8px] uppercase tracking-[0.1em]" style={{ color: statusConfig.color }}>
              {statusConfig.label}
            </MonoText>
            <View className="h-[2px] w-[2px] rounded-full bg-fg-muted/50" />
            <MonoText className="text-[9px] font-mono tracking-[0.1em]" style={{ color: hex['fg-muted'] }}>
              {MOCK_TERMINAL_PREVIEW.timeAgo}
            </MonoText>
          </View>
          <MonoText className="mt-1 text-[11px] text-fg" numberOfLines={1}>
            $ {MOCK_TERMINAL_PREVIEW.command}
          </MonoText>
        </View>

        <Ionicons name="chevron-forward" size={18} color={hex['fg-muted']} />
      </View>
    </AnimatedPressable>
  );
}
