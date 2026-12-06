import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { DeckButton } from '@/components/jarvis/deck-button';
import { Screen } from '@/components/jarvis/screen';
import { JARVIS_DECK_BUTTONS } from '@/lib/jarvis';
import { MOCK_SESSIONS, MOCK_STATUS, type JarvisStatus } from '@/lib/mock-data';

type JarvisButtonId = (typeof JARVIS_DECK_BUTTONS)[number]['id'];

const STATUS_TONE: Record<JarvisStatus['tone'], string> = {
  success: 'text-emerald-400',
  accent: 'text-brand-400',
  muted: 'text-slate-300',
  danger: 'text-rose-400',
};

const SESSION_DOT = {
  ativa: 'bg-emerald-400',
  'concluída': 'bg-brand-400',
  falhou: 'bg-rose-400',
} as const;

const SESSION_TEXT = {
  ativa: 'text-emerald-400',
  'concluída': 'text-brand-400',
  falhou: 'text-rose-400',
} as const;

export default function JarvisHomeScreen() {
  const router = useRouter();
  const [active, setActive] = React.useState<JarvisButtonId | null>(null);

  const handleButton = (id: JarvisButtonId) => {
    setActive(id);
    const button = JARVIS_DECK_BUTTONS.find((b) => b.id === id);
    if (button?.route) router.push(button.route as any);
  };

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-slate-800/60 bg-slate-900/40 z-10">
        <Ionicons name="rocket-outline" size={22} color="#60b8fa" />
        <Text className="text-lg font-bold tracking-tight text-slate-100">Jarvis</Text>
        <Text className="flex-1 text-[10px] font-mono text-slate-500 uppercase tracking-widest text-right">
          stream deck · terminal · voz
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View className="flex-row gap-2">
          {MOCK_STATUS.map((item) => (
            <View
              key={item.id}
              className="flex-1 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5"
            >
              <Text className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                {item.label}
              </Text>
              <Text className={`mt-1 text-sm font-mono font-semibold ${STATUS_TONE[item.tone]}`}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        <Text className="mb-3 mt-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Deck de comandos
        </Text>
        <View className="flex-col gap-3">
          {[0, 2].map((start) => (
            <View key={start} className="flex-row gap-3">
              {JARVIS_DECK_BUTTONS.slice(start, start + 2).map((button) => (
                <DeckButton
                  key={button.id}
                  button={button}
                  active={active ?? ''}
                  onPress={handleButton}
                />
              ))}
            </View>
          ))}
        </View>

        <View className="mb-3 mt-8 flex-row items-center">
          <Text className="flex-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Sessões recentes
          </Text>
          <Text className="text-[10px] font-mono text-slate-600">mock</Text>
        </View>

        <View className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
          {MOCK_SESSIONS.map((session, index) => (
            <Pressable
              key={session.id}
              onPress={() => router.push('/jarvis/chat' as any)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir sessão ${session.title}`}
              className={`
                flex-row items-center gap-3 px-3 py-3
                ${index > 0 ? 'border-t border-slate-800/60' : ''}
              `}
            >
              <View className="h-9 w-9 items-center justify-center rounded-lg bg-slate-800/80">
                <Ionicons name={session.icon as any} size={16} color="#94a3b8" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-slate-100" numberOfLines={1}>
                  {session.title}
                </Text>
                <Text className="mt-0.5 text-[10px] font-mono text-slate-500">
                  {session.project} · {session.time}
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className={`h-1.5 w-1.5 rounded-full ${SESSION_DOT[session.status]}`} />
                <Text className={`text-[10px] font-medium ${SESSION_TEXT[session.status]}`}>
                  {session.status}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text className="mt-4 text-center text-[10px] font-mono text-slate-600">
          dados simulados · nenhuma ação real é executada
        </Text>
      </ScrollView>
    </Screen>
  );
}
