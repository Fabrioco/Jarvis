import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Screen } from '@/components/jarvis/screen';
import { JarvisDialog } from '@/components/jarvis/jarvis-dialog';
import { useTheme } from '@/lib/theme';
import { usePreferences } from '@/lib/preferences';
import { useMotion } from '@/lib/motion';
import { SPRING_PRESS, SEMANTIC_HEX } from '@/components/jarvis/theme';
import { useSettings } from '@/hooks';

type DialogState =
  | { type: 'none' }
  | { type: 'message'; title: string; message: string; tone?: 'default' | 'success' | 'danger' }
  | { type: 'token' };

const THEME_OPTIONS = [
  { key: 'system', label: 'Sistema', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Claro', icon: 'sunny-outline' },
  { key: 'dark', label: 'Escuro', icon: 'moon-outline' },
] as const;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-2">
      <Text className="text-xs font-semibold text-fg-muted uppercase tracking-wider mb-2 px-1">{title}</Text>
      <View className="gap-2">{children}</View>
    </View>
  );
}

function SettingRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) {
  const { reduced } = useMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const content = (
    <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
        <Ionicons name={icon as any} size={18} color="var(--color-accent)" />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-fg">{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );

  if (!onPress) return content;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        if (!reduced) scale.set(withSpring(0.985, SPRING_PRESS));
      }}
      onPressOut={() => {
        if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
      }}
      style={style}
    >
      {content}
    </AnimatedPressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { mode, setPreference, preference } = useTheme();
  const { reduceAnimations, setReduceAnimations } = usePreferences();
  const { settings, isLoading, updateSetting, clearSettings } = useSettings();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];

  const [dialog, setDialog] = React.useState<DialogState>({ type: 'none' });
  const [tokenDraft, setTokenDraft] = React.useState('');
  const [testingGateway, setTestingGateway] = React.useState(false);

  const handleTestGateway = async () => {
    setTestingGateway(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const endpoints = ['/api/health', '/health', '/v1/models'];
      let response: Response | null = null;
      let lastStatus: number | null = null;

      for (const endpoint of endpoints) {
        const headers: Record<string, string> = { 'bypass-tunnel-reminder': '1' };
        if (settings.token) headers.Authorization = `Bearer ${settings.token}`;
        const res = await fetch(`${settings.gatewayUrl}${endpoint}`, {
          method: 'GET',
          signal: controller.signal,
          headers,
        });
        lastStatus = res.status;
        if (res.ok) {
          response = res;
          break;
        }
        if (res.status === 401 || res.status === 403) {
          response = res;
          break;
        }
      }

      clearTimeout(timeoutId);
      if (response?.ok) {
        setDialog({
          type: 'message',
          title: 'Gateway conectado',
          message: 'O OmniRoute respondeu com sucesso. A conexão está pronta para uso.',
          tone: 'success',
        });
      } else if (response && (response.status === 401 || response.status === 403)) {
        setDialog({
          type: 'message',
          title: 'Gateway encontrado',
          message: `O servidor respondeu (${response.status}), mas o token foi recusado. Confira o token.`,
          tone: 'danger',
        });
      } else {
        setDialog({
          type: 'message',
          title: 'Falha ao conectar',
          message: `O gateway respondeu com status ${lastStatus ?? 'desconhecido'}. Verifique a URL e o serviço.`,
          tone: 'danger',
        });
      }
    } catch {
      setDialog({
        type: 'message',
        title: 'Erro de conexão',
        message: 'Não foi possível conectar ao gateway. Verifique a URL e tente novamente.',
        tone: 'danger',
      });
    } finally {
      setTestingGateway(false);
    }
  };

  const openTokenDialog = () => {
    setTokenDraft(settings.token);
    setDialog({ type: 'token' });
  };

  const saveToken = async () => {
    await updateSetting('token', tokenDraft.trim());
    setDialog({
      type: 'message',
      title: 'Token salvo',
      message: tokenDraft.trim()
        ? 'Seu token foi salvo localmente neste dispositivo.'
        : 'O token foi removido deste dispositivo.',
      tone: 'success',
    });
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

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Animated.View entering={reduced ? undefined : FadeInDown.duration(260).springify().damping(18).stiffness(180)}>
          <SettingsSection title="Aparência">
            <View className="rounded-xl border border-border bg-surface px-4 py-3">
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <Ionicons name="color-palette-outline" size={18} color="var(--color-accent)" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-fg">Tema</Text>
                  <Text className="mt-0.5 text-[11px] font-mono text-fg-muted">
                    {preference === 'system' ? 'Seguir sistema' : preference === 'dark' ? 'Escuro' : 'Claro'}
                  </Text>
                </View>
              </View>

              <View className="mt-3 flex-row gap-2">
                {THEME_OPTIONS.map((option) => {
                  const active = preference === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setPreference(option.key)}
                      className="flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5"
                      style={{
                        backgroundColor: active ? hex.primary : 'transparent',
                        borderColor: active ? hex.primary : hex.border,
                      }}
                    >
                      <Ionicons
                        name={option.icon as any}
                        size={14}
                        color={active ? hex.bg : hex['fg-muted']}
                      />
                      <Text
                        className="text-[12px] font-medium"
                        style={{ color: active ? hex.bg : hex.fg }}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </SettingsSection>
        </Animated.View>

        <Animated.View entering={reduced ? undefined : FadeInDown.delay(40).duration(260).springify().damping(18).stiffness(180)}>
          <SettingsSection title="Animações">
            <SettingRow
              icon="sparkles-outline"
              title="Reduzir animações"
              subtitle="Desativa transições e usa apenas fades"
              right={
                <Switch
                  value={reduceAnimations}
                  onValueChange={setReduceAnimations}
                  trackColor={{ false: 'var(--color-border)', true: 'var(--color-primary)' }}
                  thumbColor="var(--color-on-primary)"
                />
              }
            />
          </SettingsSection>
        </Animated.View>

        <Animated.View entering={reduced ? undefined : FadeInDown.delay(80).duration(260).springify().damping(18).stiffness(180)}>
          <SettingsSection title="Conexão">
            <SettingRow
              icon="server-outline"
              title="Gateway OmniRoute"
              subtitle={settings.gatewayUrl}
              right={
                <View className="flex-row items-center gap-2">
                  <View className="flex-row items-center gap-1.5 rounded-full border border-border bg-bg/40 px-2.5 py-1">
                    <View
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: testingGateway ? hex.warning : hex['fg-muted'] }}
                    />
                    <Text className="text-[10px] font-mono text-fg-muted">
                      {testingGateway ? 'testando' : 'pronto'}
                    </Text>
                  </View>
                  <Pressable
                    onPress={handleTestGateway}
                    disabled={testingGateway}
                    className="flex-row items-center gap-1.5 rounded-full border border-border bg-surface/60 px-3 py-1.5"
                    style={{ opacity: testingGateway ? 0.7 : 1 }}
                  >
                    <Ionicons name="refresh-outline" size={14} color="var(--color-accent)" />
                    <Text className="text-[11px] text-fg-secondary">Testar</Text>
                  </Pressable>
                </View>
              }
            />
            <SettingRow
              icon="log-out-outline"
              title="Desconectar"
              subtitle="Limpa o token e volta para a tela de conexão"
              onPress={() => {
                void (async () => {
                  await clearSettings();
                  router.replace('/connect');
                })();
              }}
              right={<Ionicons name="chevron-forward" size={16} color={hex['fg-muted']} />}
            />
          </SettingsSection>
        </Animated.View>

        <Animated.View entering={reduced ? undefined : FadeInDown.delay(120).duration(260).springify().damping(18).stiffness(180)}>
          <SettingsSection title="Modelo e Autenticação">
            <SettingRow
              icon="cube-outline"
              title="Modelo padrão"
              subtitle={settings.model}
            />
            <SettingRow
              icon="key-outline"
              title="Token de acesso"
              subtitle={settings.token ? `sk-••••••••••${settings.token.slice(-4)}` : 'Não configurado'}
              onPress={openTokenDialog}
              right={
                <View className="flex-row items-center gap-1.5 rounded-full border border-border bg-surface/60 px-3 py-1.5">
                  <Ionicons name="pencil-outline" size={14} color="var(--color-accent)" />
                  <Text className="text-[11px] text-fg-secondary">{settings.token ? 'Alterar' : 'Configurar'}</Text>
                </View>
              }
            />
          </SettingsSection>
        </Animated.View>

        <Animated.View entering={reduced ? undefined : FadeInDown.delay(160).duration(260).springify().damping(18).stiffness(180)}>
          <SettingsSection title="Voz">
            <SettingRow
              icon="mic-outline"
              title="Reconhecimento de voz"
              subtitle="pt-BR · Google Speech API"
              right={
                <Switch
                  value={settings.voiceEnabled}
                  onValueChange={(v) => updateSetting('voiceEnabled', v)}
                  trackColor={{ false: 'var(--color-border)', true: 'var(--color-primary)' }}
                  thumbColor="var(--color-on-primary)"
                />
              }
            />
          </SettingsSection>
        </Animated.View>

        <Animated.View entering={reduced ? undefined : FadeInDown.delay(200).duration(260).springify().damping(18).stiffness(180)}>
          <SettingsSection title="Sobre">
            <SettingRow
              icon="information-circle-outline"
              title="Versão"
              subtitle="jarvis-app 1.0.0 · Expo SDK 58"
            />
          </SettingsSection>
        </Animated.View>

        <Animated.View entering={reduced ? undefined : FadeInDown.delay(240).duration(260).springify().damping(18).stiffness(180)}>
          <View className="mt-2 rounded-xl border border-border bg-surface/50 px-4 py-3">
            <Text className="text-[11px] leading-relaxed text-fg-muted">
              As configurações são salvas localmente. A conexão real com o OpenCode/OmniRoute
              requer o gateway rodando em {settings.gatewayUrl}.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <JarvisDialog
        visible={dialog.type === 'message'}
        title={dialog.type === 'message' ? dialog.title : ''}
        message={dialog.type === 'message' ? dialog.message : undefined}
        tone={dialog.type === 'message' ? dialog.tone : 'default'}
        onClose={() => setDialog({ type: 'none' })}
        actions={[{ label: 'Ok', onPress: () => setDialog({ type: 'none' }), variant: 'primary' }]}
      />

      <JarvisDialog
        visible={dialog.type === 'token'}
        title="Token de acesso"
        message="Informe o token do OmniRoute/OpenCode. Deixe em branco para remover."
        onClose={() => setDialog({ type: 'none' })}
        input={{
          value: tokenDraft,
          onChangeText: setTokenDraft,
          placeholder: 'sk-...',
          secureTextEntry: true,
          autoCapitalize: 'none',
        }}
        actions={[
          { label: 'Cancelar', onPress: () => setDialog({ type: 'none' }), variant: 'ghost' },
          {
            label: 'Salvar',
            onPress: () => {
              void saveToken();
            },
            variant: 'primary',
          },
        ]}
      />
    </Screen>
  );
}
