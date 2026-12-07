import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Switch, Text, View, Alert } from 'react-native';

import { Screen } from '@/components/jarvis/screen';
import { useTheme } from '@/lib/theme';
import { usePreferences } from '@/lib/preferences';
import { useSettings } from '@/hooks';

type SettingTone = 'success' | 'accent' | 'muted' | 'danger';

type SettingItem = {
  icon: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: SettingTone;
};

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
  const { settings, isLoading, updateSetting } = useSettings();

  const handleTestGateway = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(`${settings.gatewayUrl}/health`, { method: 'GET', signal: controller.signal });
      clearTimeout(timeoutId);
      if (response.ok) {
        Alert.alert('Sucesso', 'Gateway OmniRoute está online e acessível');
      } else {
        Alert.alert('Erro', `Gateway retornou status ${response.status}`);
      }
    } catch (err) {
      Alert.alert('Erro de conexão', 'Não foi possível conectar ao gateway. Verifique a URL e tente novamente.');
    }
  };

  const handleSaveToken = async () => {
    Alert.prompt(
      'Token de acesso',
      'Digite seu token de acesso do OmniRoute/OpenCode',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salvar',
          onPress: async (token) => {
            if (token) {
              await updateSetting('token', token);
            }
          },
        },
      ],
      'secure-text'
    );
  };

  if (isLoading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <Text className="text-fg-muted">Carregando configurações…</Text>
        </View>
      </Screen>
    );
  }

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
        <Text className="text-[10px] font-mono text-fg-muted">v1.0.0</Text>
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

        <SettingsSection title="Conexão">
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="server-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Gateway OmniRoute</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">{settings.gatewayUrl}</Text>
            </View>
            <Pressable
              onPress={handleTestGateway}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-surface/60"
            >
              <Ionicons name="refresh-outline" size={14} color="var(--color-accent)" />
              <Text className="text-[11px] text-fg-secondary">Testar</Text>
            </Pressable>
          </View>
        </SettingsSection>

        <SettingsSection title="Modelo e Autenticação">
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="sparkles-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Modelo padrão</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">{settings.model}</Text>
            </View>
          </View>

          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="key-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Token de acesso</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">
                {settings.token ? 'sk-••••••••••' + settings.token.slice(-4) : 'Não configurado'}
              </Text>
            </View>
            <Pressable
              onPress={handleSaveToken}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-surface/60"
            >
              <Ionicons name="pencil-outline" size={14} color="var(--color-accent)" />
              <Text className="text-[11px] text-fg-secondary">{settings.token ? 'Alterar' : 'Configurar'}</Text>
            </Pressable>
          </View>
        </SettingsSection>

        <SettingsSection title="Voz">
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="mic-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Reconhecimento de voz</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">pt-BR · Google Speech API</Text>
            </View>
            <Switch
              value={settings.voiceEnabled}
              onValueChange={(v) => updateSetting('voiceEnabled', v)}
              trackColor={{ false: 'var(--color-border)', true: 'var(--color-primary)' }}
              thumbColor="var(--color-on-primary)"
            />
          </View>
        </SettingsSection>

        <SettingsSection title="Sobre">
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Ionicons name="information-circle-outline" size={18} color="var(--color-accent)" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-fg">Versão</Text>
              <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">jarvis-app 1.0.0 · Expo SDK 58</Text>
            </View>
          </View>
        </SettingsSection>

        <View className="mt-2 rounded-xl border border-border bg-surface/50 px-4 py-3">
          <Text className="text-[11px] leading-relaxed text-fg-muted">
            As configurações são salvas localmente. A conexão real com o OpenCode/OmniRoute
            requer o gateway rodando em {settings.gatewayUrl}.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}