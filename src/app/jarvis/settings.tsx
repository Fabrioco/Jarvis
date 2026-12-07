import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';

import { Screen } from '@/components/jarvis/screen';
import { useTheme } from '@/lib/theme';
import { usePreferences } from '@/lib/preferences';

type SettingTone = 'success' | 'accent' | 'muted' | 'danger';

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
    icon: 'information-circle-outline',
    title: 'Versão',
    subtitle: 'jarvis-app 1.0.0 · Expo SDK 58',
    badge: 'skeleton',
    tone: 'muted',
  },
];

const BADGE_TONE: Record<SettingTone, string> = {
  success: 'border-success/40 bg-success/10 text-success',
  accent: 'border-accent/40 bg-accent/10 text-accent',
  danger: 'border-danger/40 bg-danger/10 text-danger',
  muted: 'border-fg-muted/30 bg-fg-muted/10 text-fg-muted',
};

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-4">
      <Text className="text-xs font-semibold text-fg-muted uppercase tracking-wider mb-2">{title}</Text>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { mode, setPreference, preference } = useTheme();
  const { reduceAnimations, setReduceAnimations } = usePreferences();

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-border bg-surface/80 z-10">
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Ionicons name="arrow-back-outline" size={20} color="var(--color-fg-secondary)" />
        </Pressable>
        <Text className="flex-1 text-lg font-bold tracking-tight text-fg">Ajustes</Text>
        <Text className="text-[10px] font-mono text-fg-muted">mock</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <SettingsSection title="Aparência">
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="color-palette-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Tema</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">
                {preference === 'system' ? 'Sistema' : preference === 'dark' ? 'Escuro' : 'Claro'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Text className="text-[11px] font-mono text-fg-muted w-12 text-right">Claro</Text>
              <Switch
                value={mode === 'light'}
                onValueChange={(v) => setPreference(v ? 'light' : 'dark')}
                trackColor={{ false: 'var(--color-border)', true: 'var(--color-primary)' }}
                thumbColor="var(--color-on-primary)"
              />
              <Text className="text-[11px] font-mono text-fg-muted w-12">Escuro</Text>
            </View>
          </View>
        </SettingsSection>

        <SettingsSection title="Animações">
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="timer-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Reduzir animações</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">
                Desativa transições e usa apenas fades
              </Text>
            </View>
            <Switch
              value={reduceAnimations}
              onValueChange={setReduceAnimations}
              trackColor={{ false: 'var(--color-border)', true: 'var(--color-primary)' }}
              thumbColor="var(--color-on-primary)"
            />
          </View>
        </SettingsSection>

        <SettingsSection title="Configuração do Jarvis">
          {SETTINGS.map((item) => (
            <View key={item.title} className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
              <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <Ionicons name={item.icon as any} size={18} color="var(--color-accent)" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-fg">{item.title}</Text>
                <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">{item.subtitle}</Text>
              </View>
              <View className={`rounded-full border px-2 py-0.5 ${BADGE_TONE[item.tone]}`}>
                <Text className={`text-[9px] font-mono ${BADGE_TONE[item.tone]}`}>{item.badge}</Text>
              </View>
            </View>
          ))}
        </SettingsSection>

        <View className="mt-2 rounded-xl border border-border bg-surface/50 px-4 py-3">
          <Text className="text-[11px] leading-relaxed text-fg-muted">
            Esta tela usa valores simulados. A conexão real com o OpenCode e o OmniRoute será
            adicionada em uma próxima etapa.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
