import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '@/lib/theme';

import { useSessions } from '@/hooks/useSessions';
import { DURATION, STAGGER, useMotion } from '@/lib/motion';

import { MonoText } from './mono-text';
import { PulseDot } from './pulse-dot';
import { SPRING_PRESS, SEMANTIC_HEX } from './theme';

type RecentSessionsProps = {
  filter?: 'all' | 'ativa' | 'concluída' | 'falhou';
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function SessionRow({
  session,
  index,
  color,
  label,
  isActive,
  onPress,
  hex,
}: {
  session: import('@/lib/mock-data').JarvisSession;
  index: number;
  color: string;
  label: string;
  isActive: boolean;
  onPress: () => void;
  hex: (typeof SEMANTIC_HEX)[keyof typeof SEMANTIC_HEX];
}) {
  const { reduced } = useMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(index * STAGGER).springify().damping(18).stiffness(180)}
      layout={LinearTransition.springify().damping(18).stiffness(180)}
    >
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          if (!reduced) scale.set(withSpring(0.985, SPRING_PRESS));
        }}
        onPressOut={() => {
          if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
        }}
        accessibilityRole="button"
        accessibilityLabel={`Abrir sessão ${session.title}`}
        accessibilityHint="Abre a conversa"
        android_ripple={{ color: hex.primary }}
        className={`flex-row items-center gap-3 px-3.5 py-3 ${index > 0 ? 'border-t border-border' : ''}`}
        style={[
          {
            backgroundColor: isActive ? hex.success + '15' : 'transparent',
          },
          animatedStyle,
        ]}
      >
        <View className="h-8 w-8 items-center justify-center rounded-lg border" style={{ borderColor: color + '40', backgroundColor: color + '15' }}>
          <Ionicons name={session.icon as any} size={14} color={color} />
        </View>

        <View className="flex-1">
          <Text className="text-[13px] font-medium text-fg" numberOfLines={1}>
            {session.title}
          </Text>
          <View className="mt-1 flex-row items-center gap-1.5">
            <MonoText className="text-[8px] uppercase tracking-[0.14em] text-fg-muted">
              {session.project}
            </MonoText>
            <View className="h-[2px] w-[2px] rounded-full bg-fg-muted/50" />
            <MonoText className="text-[8px] tracking-[0.1em] text-fg-muted/70">
              {session.time}
            </MonoText>
          </View>
        </View>

        <View className="flex-row items-center gap-1 rounded-full border px-2 py-0.5" style={{ borderColor: color + '40', backgroundColor: color + '10' }}>
          {isActive ? (
            <PulseDot size={3} color={color} />
          ) : (
            <View className="h-[3px] w-[3px] rounded-full" style={{ backgroundColor: color }} />
          )}
          <MonoText className="text-[8px] uppercase tracking-[0.08em]" style={{ color }}>
            {label}
          </MonoText>
        </View>

        <Ionicons name="chevron-forward" size={12} color={hex['fg-muted']} />
      </AnimatedPressable>
    </Animated.View>
  );
}

export function RecentSessions({ filter = 'all' }: RecentSessionsProps) {
  const router = useRouter();
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];
  const { sessions, isLoading, error } = useSessions();

  const STATUS: Record<string, { color: string; label: string }> = {
    ativa: { color: hex.success, label: 'Ativa' },
    'concluída': { color: hex.accent, label: 'Concluída' },
    falhou: { color: hex.danger, label: 'Falhou' },
  };

  const filteredSessions = filter === 'all'
    ? sessions
    : sessions.filter((s) => s.status === filter);

  if (isLoading) {
    return (
      <View className="rounded-2xl border border-border bg-surface p-6 items-center">
        <Text className="text-[11px] font-mono text-fg-muted">Carregando sessões…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <Animated.View
        entering={FadeInDown.duration(DURATION.base)}
        className="rounded-2xl border border-border bg-surface p-6 items-center"
      >
        <MonoText className="text-[11px] text-fg-muted">
          {error}
        </MonoText>
      </Animated.View>
    );
  }

  if (filteredSessions.length === 0) {
    return (
      <Animated.View
        entering={FadeInDown.duration(DURATION.base)}
        className="rounded-2xl border border-border bg-surface p-6 items-center"
      >
        <MonoText className="text-[11px] text-fg-muted">
          Nenhuma sessão encontrada
        </MonoText>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      layout={reduced ? undefined : LinearTransition.springify().damping(18).stiffness(180)}
      className="rounded-2xl border border-border bg-surface overflow-hidden"
    >
      {filteredSessions.map((session, index) => {
        const { color, label } = STATUS[session.status];
        const isActive = session.status === 'ativa';

        return (
          <SessionRow
            key={session.id}
            session={session}
            index={index}
            color={color}
            label={label}
            isActive={isActive}
            hex={hex}
            onPress={() => router.push('/jarvis/chat' as any)}
          />
        );
      })}
    </Animated.View>
  );
}
