import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

export type AuthConnection = {
  gatewayUrl: string;
  token: string;
};

type AuthContextValue = {
  gatewayUrl: string;
  token: string;
  isLoading: boolean;
  isConfigured: boolean;
  isAuthenticated: boolean;
  saveConnection: (next: AuthConnection) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const STORAGE_KEY = 'jarvis_connection_v1';
const DEFAULT_GATEWAY_URL = 'http://127.0.0.1:20128';
const LEGACY_GATEWAY_KEY = 'gateway_url';
const LEGACY_TOKEN_KEY = 'auth_token';

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeGatewayUrl(input: string): string {
  const trimmed = (input || '').trim().replace(/\/+$/, '');
  return trimmed || DEFAULT_GATEWAY_URL;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [gatewayUrl, setGatewayUrl] = useState(DEFAULT_GATEWAY_URL);
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const raw = await SecureStore.getItemAsync(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AuthConnection>;
        setGatewayUrl(normalizeGatewayUrl(parsed.gatewayUrl || DEFAULT_GATEWAY_URL));
        setToken((parsed.token || '').trim());
        return;
      }

      // Migration from legacy keys used by older hooks
      const legacyGateway = (await SecureStore.getItemAsync(LEGACY_GATEWAY_KEY)) || DEFAULT_GATEWAY_URL;
      const legacyToken = (await SecureStore.getItemAsync(LEGACY_TOKEN_KEY)) || '';
      const migrated = {
        gatewayUrl: normalizeGatewayUrl(legacyGateway),
        token: legacyToken.trim(),
      };
      setGatewayUrl(migrated.gatewayUrl);
      setToken(migrated.token);
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(migrated));
    } catch (err) {
      console.error('[auth] failed to load connection', err);
      setGatewayUrl(DEFAULT_GATEWAY_URL);
      setToken('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load persisted connection on mount.
    setTimeout(() => {
      void refresh();
    }, 0);
  }, [refresh]);

  const saveConnection = useCallback(async (next: AuthConnection) => {
    const normalized: AuthConnection = {
      gatewayUrl: normalizeGatewayUrl(next.gatewayUrl),
      token: (next.token || '').trim(),
    };

    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(normalized));
    // keep legacy keys in sync during migration period
    await SecureStore.setItemAsync(LEGACY_GATEWAY_KEY, normalized.gatewayUrl);
    if (normalized.token) {
      await SecureStore.setItemAsync(LEGACY_TOKEN_KEY, normalized.token);
    } else {
      await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);
    }

    setGatewayUrl(normalized.gatewayUrl);
    setToken(normalized.token);
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);
    // keep gateway url? clear to default for clean state
    await SecureStore.deleteItemAsync(LEGACY_GATEWAY_KEY);
    setGatewayUrl(DEFAULT_GATEWAY_URL);
    setToken('');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      gatewayUrl,
      token,
      isLoading,
      isConfigured: Boolean(gatewayUrl),
      isAuthenticated: Boolean(token),
      saveConnection,
      logout,
      refresh,
    }),
    [gatewayUrl, token, isLoading, saveConnection, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

export async function getStoredConnection(): Promise<AuthConnection> {
  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AuthConnection>;
      return {
        gatewayUrl: normalizeGatewayUrl(parsed.gatewayUrl || DEFAULT_GATEWAY_URL),
        token: (parsed.token || '').trim(),
      };
    }

    const legacyGateway = (await SecureStore.getItemAsync(LEGACY_GATEWAY_KEY)) || DEFAULT_GATEWAY_URL;
    const legacyToken = (await SecureStore.getItemAsync(LEGACY_TOKEN_KEY)) || '';
    return { gatewayUrl: normalizeGatewayUrl(legacyGateway), token: legacyToken.trim() };
  } catch {
    return { gatewayUrl: DEFAULT_GATEWAY_URL, token: '' };
  }
}
