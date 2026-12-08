import { useCallback } from 'react';
import { useAuth } from '@/lib/auth';

type Settings = {
  gatewayUrl: string;
  token: string;
  password: string;
  model: string;
  voiceEnabled: boolean;
};

const DEFAULT_MODEL = 'omniroute/free';

export function useSettings() {
  const { gatewayUrl, token, password, isLoading, saveConnection, logout, refresh } = useAuth();

  // Keep a stable shape for existing screens while auth is the source of truth.
  const settings: Settings = {
    gatewayUrl,
    token,
    password,
    model: DEFAULT_MODEL,
    voiceEnabled: true,
  };

  const updateSetting = useCallback(
    async <K extends keyof Settings>(key: K, value: Settings[K]) => {
      if (key === 'gatewayUrl') {
        await saveConnection({ gatewayUrl: String(value), token, password });
        return;
      }
      if (key === 'token') {
        await saveConnection({ gatewayUrl, token: String(value), password });
        return;
      }
      if (key === 'password') {
        await saveConnection({ gatewayUrl, token, password: String(value) });
        return;
      }
      // model/voiceEnabled are not persisted yet in this step
    },
    [gatewayUrl, token, password, saveConnection],
  );

  const clearSettings = useCallback(async () => {
    await logout();
  }, [logout]);

  return {
    settings,
    isLoading,
    saveSettings: async (_newSettings: Partial<Settings>) => {
      await saveConnection({
        gatewayUrl: _newSettings.gatewayUrl ?? gatewayUrl,
        token: _newSettings.token ?? token,
        password: _newSettings.password ?? password,
      });
    },
    updateSetting,
    clearSettings,
    refresh,
  };
}
