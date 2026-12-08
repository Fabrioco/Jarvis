import { useCallback } from 'react';
import { useAuth } from '@/lib/auth';

type Settings = {
  gatewayUrl: string;
  token: string;
  managementToken: string;
  model: string;
  voiceEnabled: boolean;
};

const DEFAULT_MODEL = 'omniroute/free';

export function useSettings() {
  const { gatewayUrl, token, managementToken, isLoading, saveConnection, logout, refresh } = useAuth();

  // Keep a stable shape for existing screens while auth is the source of truth.
  const settings: Settings = {
    gatewayUrl,
    token,
    managementToken,
    model: DEFAULT_MODEL,
    voiceEnabled: true,
  };

  const updateSetting = useCallback(
    async <K extends keyof Settings>(key: K, value: Settings[K]) => {
      if (key === 'gatewayUrl') {
        await saveConnection({ gatewayUrl: String(value), token, managementToken });
        return;
      }
      if (key === 'token') {
        await saveConnection({ gatewayUrl, token: String(value), managementToken });
        return;
      }
      if (key === 'managementToken') {
        await saveConnection({ gatewayUrl, token, managementToken: String(value) });
        return;
      }
      // model/voiceEnabled are not persisted yet in this step
    },
    [gatewayUrl, token, managementToken, saveConnection],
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
        managementToken: _newSettings.managementToken ?? managementToken,
      });
    },
    updateSetting,
    clearSettings,
    refresh,
  };
}
