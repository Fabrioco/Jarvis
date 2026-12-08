import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/jarvis/screen';
import { JarvisDialog } from '@/components/jarvis/jarvis-dialog';
import { MonoText } from '@/components/jarvis/mono-text';
import { useAuth } from '@/lib/auth';
import { testGatewayConnection } from '@/lib/api';
import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from '@/components/jarvis/theme';

export default function ConnectScreen() {
  const router = useRouter();
  const { gatewayUrl: savedGatewayUrl, token: savedToken, managementToken: savedManagementToken, isLoading, saveConnection } = useAuth();
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];

  const [gatewayUrl, setGatewayUrl] = React.useState(savedGatewayUrl);
  const [token, setToken] = React.useState(savedToken);
  const [managementToken, setManagementToken] = React.useState(savedManagementToken);
  const [testing, setTesting] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [dialog, setDialog] = React.useState<{ title: string; message: string; tone: 'default' | 'success' | 'danger' } | null>(null);

  React.useEffect(() => {
    if (isLoading) return;
    // Sync form once after stored connection loads (defer to satisfy lint rule).
    const t = setTimeout(() => {
      setGatewayUrl((prev) => (prev === savedGatewayUrl ? prev : savedGatewayUrl));
      setToken((prev) => (prev === savedToken ? prev : savedToken));
      setManagementToken((prev) => (prev === savedManagementToken ? prev : savedManagementToken));
    }, 0);
    return () => clearTimeout(t);
  }, [isLoading, savedGatewayUrl, savedToken, savedManagementToken]);

  const handleTest = async () => {
    const url = gatewayUrl.trim().replace(/\/+$/, '');
    if (!url) {
      setDialog({ title: 'URL obrigatória', message: 'Informe a URL do gateway para testar a conexão.', tone: 'danger' });
      return;
    }
    setTesting(true);
    try {
      const result = await testGatewayConnection({ gatewayUrl: url, token: token.trim(), managementToken: managementToken.trim() });
      if (result.ok) {
        setDialog({ title: 'Gateway conectado', message: result.message, tone: 'success' });
      } else if (result.reachable && !result.authOk) {
        setDialog({ title: 'Gateway encontrado', message: result.message, tone: 'danger' });
      } else {
        setDialog({ title: 'Falha ao conectar', message: result.message, tone: 'danger' });
      }
    } catch {
      setDialog({ title: 'Erro de conexão', message: 'Não foi possível conectar ao gateway. Verifique a URL e a rede.', tone: 'danger' });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    const url = gatewayUrl.trim().replace(/\/+$/, '');
    const nextToken = token.trim();
    const nextManagementToken = managementToken.trim() || 'sk_omniroute';
    if (!url) {
      setDialog({ title: 'URL obrigatória', message: 'Informe a URL do gateway.', tone: 'danger' });
      return;
    }
    if (!nextToken) {
      setDialog({ title: 'Token obrigatório', message: 'Informe o token de acesso para conectar.', tone: 'danger' });
      return;
    }

    setSaving(true);
    try {
      await saveConnection({ gatewayUrl: url, token: nextToken, managementToken: nextManagementToken });
      router.replace('/jarvis');
    } catch {
      setDialog({ title: 'Erro ao salvar', message: 'Não foi possível salvar a conexão neste dispositivo.', tone: 'danger' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 16, flexGrow: 1 }}>
        <View className="mt-6 items-center">
          <View className="h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface">
            <Text className="text-3xl font-bold text-fg">J</Text>
          </View>
          <Text className="mt-4 text-2xl font-bold tracking-tight text-fg">Conectar ao Jarvis</Text>
          <Text className="mt-2 max-w-[300px] text-center text-sm leading-5 text-fg-muted">
            Informe o gateway OpenCode e sua chave de acesso para carregar seus dados reais.
          </Text>
        </View>

        <View className="mt-4 rounded-2xl border border-border bg-surface p-4 gap-4">
          <View>
            <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-muted">Gateway URL</Text>
            <View className="flex-row items-center rounded-xl border border-border bg-bg/60 px-3">
              <Ionicons name="server-outline" size={16} color={hex['fg-muted']} />
              <TextInput
                value={gatewayUrl}
                onChangeText={setGatewayUrl}
                placeholder="http://127.0.0.1:20128"
                placeholderTextColor={hex['fg-muted']}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                className="flex-1 px-3 py-3 text-sm text-fg"
              />
            </View>
          </View>

          <View>
            <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-muted">Token de acesso</Text>
            <View className="flex-row items-center rounded-xl border border-border bg-bg/60 px-3">
              <Ionicons name="key-outline" size={16} color={hex['fg-muted']} />
              <TextInput
                value={token}
                onChangeText={setToken}
                placeholder="Cole seu token"
                placeholderTextColor={hex['fg-muted']}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                className="flex-1 px-3 py-3 text-sm text-fg"
              />
            </View>
            <MonoText className="mt-2 text-[10px] text-fg-muted/70">
              O token é salvo localmente no dispositivo (SecureStore).
            </MonoText>
          </View>

          <View>
            <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-muted">Management Token (opcional)</Text>
            <View className="flex-row items-center rounded-xl border border-border bg-bg/60 px-3">
              <Ionicons name="shield-outline" size={16} color={hex['fg-muted']} />
              <TextInput
                value={managementToken}
                onChangeText={setManagementToken}
                placeholder="sk_omniroute"
                placeholderTextColor={hex['fg-muted']}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                className="flex-1 px-3 py-3 text-sm text-fg"
              />
            </View>
            <MonoText className="mt-2 text-[10px] text-fg-muted/70">
              Usado em endpoints de administração (/api/*). Padrão: sk_omniroute.
            </MonoText>
          </View>

          <View className="flex-row gap-2 pt-1">
            <Pressable
              onPress={handleTest}
              disabled={testing || saving}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-border bg-bg/40 px-4 py-3"
              style={{ opacity: testing || saving ? 0.7 : 1 }}
            >
              {testing ? <ActivityIndicator size="small" /> : <Ionicons name="pulse-outline" size={16} color={hex.accent} />}
              <Text className="text-sm font-medium text-fg">Testar</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={testing || saving}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl px-4 py-3"
              style={{ backgroundColor: hex.primary, opacity: testing || saving ? 0.7 : 1 }}
            >
              {saving ? <ActivityIndicator size="small" color={hex.bg} /> : <Ionicons name="arrow-forward-outline" size={16} color={hex.bg} />}
              <Text className="text-sm font-semibold" style={{ color: hex.bg }}>Entrar</Text>
            </Pressable>
          </View>
        </View>

        <View className="rounded-xl border border-border bg-surface/50 px-4 py-3">
          <Text className="text-[11px] leading-relaxed text-fg-muted">
            Dica: se o gateway OpenCode estiver na sua máquina, use o IP da rede local ou Tailscale (ex.: http://100.x.x.x:20128).
          </Text>
        </View>
      </ScrollView>

      <JarvisDialog
        visible={!!dialog}
        title={dialog?.title ?? ''}
        message={dialog?.message}
        tone={dialog?.tone ?? 'default'}
        onClose={() => setDialog(null)}
        actions={[{ label: 'Ok', onPress: () => setDialog(null), variant: 'primary' }]}
      />
    </Screen>
  );
}
