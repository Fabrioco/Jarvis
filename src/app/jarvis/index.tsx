import React from 'react';

import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { ActiveTaskTicker } from '@/components/jarvis/active-task-ticker';
import { BottomNav } from '@/components/jarvis/bottom-nav';
import { DeckButton } from '@/components/jarvis/deck-button';
import { JarvisHeader } from '@/components/jarvis/jarvis-header';
import { MiniTerminalPreview } from '@/components/jarvis/mini-terminal-preview';
import { MonoText } from '@/components/jarvis/mono-text';
import { RecentSessions } from '@/components/jarvis/recent-sessions';
import { Screen } from '@/components/jarvis/screen';
import { SessionFilters } from '@/components/jarvis/session-filters';
import { SystemStatus } from '@/components/jarvis/system-status';
import { DECK_ACCENTS, SEMANTIC_HEX, STAGGER } from '@/components/jarvis/theme';
import { JARVIS_DECK_BUTTONS } from '@/lib/jarvis';
import { useMotion } from '@/lib/motion';
import { useTheme } from '@/lib/theme';

type JarvisButtonId = (typeof JARVIS_DECK_BUTTONS)[number]['id'];

const DECK_ROWS = [JARVIS_DECK_BUTTONS.slice(0, 2), JARVIS_DECK_BUTTONS.slice(2, 4)];

function SectionLabel({ label, meta }: { label: string; meta?: string }) {
  return (
    <View className="mb-3 mt-7 flex-row items-center gap-2.5">
      <View className="h-1 w-1 rotate-45 bg-fg-muted" />
      <MonoText className="text-[9px] uppercase tracking-[0.28em] text-fg-muted">{label}</MonoText>
      <View className="flex-1 h-px bg-border" />
      {meta ? (
        <MonoText className="text-[8px] uppercase tracking-[0.16em] text-fg-muted/50">{meta}</MonoText>
      ) : null}
    </View>
  );
}

export default function JarvisHomeScreen() {
  const router = useRouter();
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const [sessionFilter, setSessionFilter] = React.useState<'all' | 'ativa' | 'concluída' | 'falhou'>('all');

  const entrance = (delay: number) => {
    if (reduced) return undefined;
    return FadeInDown.delay(delay).springify().damping(18).stiffness(180);
  };

  const handleAction = (id: JarvisButtonId) => {
    const button = JARVIS_DECK_BUTTONS.find((item) => item.id === id);
    if (button?.route) router.push(button.route as any);
  };

  // Resolve semantic accent colors to hex for current theme
  const accentHex: Record<string, string> = {};
  (Object.keys(DECK_ACCENTS) as (keyof typeof DECK_ACCENTS)[]).forEach((key) => {
    const semanticKey = DECK_ACCENTS[key];
    accentHex[key] = SEMANTIC_HEX[mode][semanticKey];
  });

  return (
    <Screen className="bg-bg">
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <Animated.View entering={entrance(0)}>
            <JarvisHeader />
          </Animated.View>

          <Animated.View entering={entrance(80)}>
            <SystemStatus />
          </Animated.View>

          <Animated.View entering={entrance(140)} className="px-4 mt-6">
            <ActiveTaskTicker />
          </Animated.View>

          <Animated.View entering={entrance(180)} className="px-4 mt-3">
            <MiniTerminalPreview />
          </Animated.View>

          <View className="px-4">
            <Animated.View entering={entrance(160)} className="mt-3">
              <SectionLabel label="Ações Rápidas" meta="Deck // 04" />
            </Animated.View>

            <Animated.View layout={reduced ? undefined : LinearTransition.springify().damping(18).stiffness(180)} className="flex-col gap-3">
              {DECK_ROWS.map((row, rowIndex) => (
                <View key={rowIndex} className="flex-row gap-3">
                  {row.map((button, columnIndex) => {
                    const index = rowIndex * 2 + columnIndex;

                    // Micro-badges por botão
                    const getBadge = (id: string) => {
                      switch (id) {
                        case 'chat':
                          return { type: 'count' as const, count: 3, color: accentHex.chat };
                        case 'terminal':
                          return { type: 'pulse' as const, color: accentHex.terminal };
                        case 'voice':
                          return { type: 'recording' as const, color: accentHex.voice };
                        case 'settings':
                          return { type: 'none' as const };
                        default:
                          return undefined;
                      }
                    };

                    return (
                      <Animated.View
                        key={button.id}
                        entering={entrance(240 + index * STAGGER)}
                        layout={reduced ? undefined : LinearTransition.springify().damping(18).stiffness(180)}
                        className="flex-1"
                      >
                        <DeckButton
                          button={button}
                          accent={accentHex[button.id]}
                          index={index}
                          onPress={handleAction}
                          badge={getBadge(button.id)}
                        />
                      </Animated.View>
                    );
                  })}
                </View>
              ))}
            </Animated.View>

            <Animated.View entering={entrance(500)}>
              <View className="flex-row items-center justify-between">
                <SectionLabel label="Sessões Recentes" meta="Log // 03" />
              </View>
            </Animated.View>

            <Animated.View entering={entrance(540)}>
              <SessionFilters onFilterChange={setSessionFilter} />
            </Animated.View>

            <Animated.View entering={entrance(560)} layout={reduced ? undefined : LinearTransition.springify().damping(18).stiffness(180)}>
              <RecentSessions filter={sessionFilter} />
            </Animated.View>

            <Animated.View entering={entrance(620)} className="mt-8 items-center gap-2.5">
              <View className="flex-row items-center gap-2">
                <View className="h-px w-7 bg-border" />
                <View className="h-1 w-1 rotate-45 bg-fg/40" />
                <View className="h-px w-7 bg-border" />
              </View>
              <MonoText className="text-[8px] uppercase tracking-[0.24em] text-fg-muted/40">
                Interface Minimalista · Dados Simulados
              </MonoText>
            </Animated.View>
          </View>
        </ScrollView>
      </View>
      <BottomNav />
    </Screen>
  );
}
