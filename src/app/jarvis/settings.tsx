import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Screen } from '@/components/jarvis/screen';

type SettingTone = 'success' | 'accent' | 'muted';

type SettingItem = {
  icon: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: SettingTone;
};

const SETTINGS: SettingItem[] = [
  {
    icon: 'server-outline',
    title: 'Gateway OmniRoute',
    subtitle: '127.0.0.1:20128',
    badge: 'online',
    tone: 'success',
  },
  {
    icon: 'sparkles-outline',
    title: 'Modelo padrão',
    subtitle: 'combo free · prioridade',
    badge: 'omniroute/free',
    tone: 'accent',
  },
  {
    icon: 'key-outline',
    title: 'Token local',
    subtitle: 'sk-••••••••••7f2a',
    badge: 'válido',
    tone: 'success',
  },
  {
    icon: 'mic-outline',
    title: 'Voz',
    subtitle: 'pt-BR · respostas faladas',
    badge: 'mock',
    tone: 'muted',
  },
  {
    icon: 'color-palette-outline',
    title: 'Aparência',
    subtitle: 'Tema terminal escuro',
    badge: 'dark',
    tone: 'muted',
  },
  {
    icon: 'information-circle-outline',
    title: 'Versão',
    subtitle: 'jarvis-app 1.0.0 · Expo SDK 58',
    badge: 'skeleton',
    tone: 'muted',
  },
];

const BADGE_TONE: Record<SettingTone, string> = {
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  accent: 'border-brand-500/40 bg-brand-500/10 text-brand-400',
  muted: 'border-slate-700 bg-slate-800/60 text-slate-400',
};

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-slate-800/60 bg-slate-900/40 z-10">
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
        >
          <Ionicons name="arrow-back-outline" size={20} color="#cbd5e1" />
        </Pressable>
        <Text className="flex-1 text-lg font-bold tracking-tight text-slate-100">Ajustes</Text>
        <Text className="text-[10px] font-mono text-slate-500">mock</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Configuração do Jarvis
        </Text>

        {SETTINGS.map((item) => (
          <View
            key={item.title}
            className="flex-row items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3"
          >
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-slate-800/80">
              <Ionicons name={item.icon as any} size={18} color="#60b8fa" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-slate-100">{item.title}</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-slate-500">{item.subtitle}</Text>
            </View>
            <View className={`rounded-full border px-2 py-0.5 ${BADGE_TONE[item.tone]}`}>
              <Text className={`text-[9px] font-mono ${BADGE_TONE[item.tone]}`}>{item.badge}</Text>
            </View>
          </View>
        ))}

        <View className="mt-2 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3">
          <Text className="text-[11px] leading-relaxed text-slate-500">
            Esta tela usa valores simulados. A conexão real com o OpenCode e o OmniRoute será
            adicionada em uma próxima etapa.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
