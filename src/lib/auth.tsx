import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

export type AuthConnection = {
  gatewayUrl: string;
  token: string;
  password?: string;
};

type AuthContextValue = {
  gatewayUrl: string;
  token: string;
  password: string;
  isLoading: boolean;
  isConfigured: boolean;
  isAuthenticated: boolean;
  saveConnection: (next: AuthConnection) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const STORAGE_KEY = 'jarvis_connection_v1';
const DEFAULT_GATEWAY_URL = 'http://100.84.252.13:20128';
const DEFAULT_PASSWORD = 'CyTGdiditKPqda21q91idQyqjVQVl3rByw4rHrmTTlE';
const LEGACY_GATEWAY_KEY = 'gateway_url';
const LEGACY_TOKEN_KEY = 'auth_token';
const LEGACY_PASSWORD_KEY = 'password';

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeGatewayUrl(input: string): string {
  const trimmed = (input || '').trim().replace(/\/+$/, '');
  return trimmed || DEFAULT_GATEWAY_URL;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [gatewayUrl, setGatewayUrl] = useState(DEFAULT_GATEWAY_URL);
  const [token, setToken] = useState('');
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const raw = await SecureStore.getItemAsync(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AuthConnection>;
        setGatewayUrl(normalizeGatewayUrl(parsed.gatewayUrl || DEFAULT_GATEWAY_URL));
        setToken((parsed.token || '').trim());
        setPassword((parsed.password || DEFAULT_PASSWORD).trim());
        return;
      }

      // Migration from legacy keys used by older hooks
      const legacyGateway = (await SecureStore.getItemAsync(LEGACY_GATEWAY_KEY)) || DEFAULT_GATEWAY_URL;
      const legacyToken = (await SecureStore.getItemAsync(LEGACY_TOKEN_KEY)) || '';
      const legacyPassword = (await SecureStore.getItemAsync(LEGACY_PASSWORD_KEY)) || DEFAULT_PASSWORD;
      const migrated = {
        gatewayUrl: normalizeGatewayUrl(legacyGateway),
        token: legacyToken.trim(),
        password: legacyPassword.trim(),
      };
      setGatewayUrl(migrated.gatewayUrl);
      setToken(migrated.token);
      setPassword(migrated.password);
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
      password: (next.password || DEFAULT_PASSWORD).trim(),
    };

    const pwd = normalized.password || DEFAULT_PASSWORD;

    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(normalized));
    // keep legacy keys in sync during migration period
    await SecureStore.setItemAsync(LEGACY_GATEWAY_KEY, normalized.gatewayUrl);
    if (normalized.token) {
      await SecureStore.setItemAsync(LEGACY_TOKEN_KEY, normalized.token);
    } else {
      await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);
    }
    if (pwd && pwd !== DEFAULT_PASSWORD) {
      await SecureStore.setItemAsync(LEGACY_PASSWORD_KEY, pwd);
    } else {
      await SecureStore.deleteItemAsync(LEGACY_PASSWORD_KEY);
    }

    setGatewayUrl(normalized.gatewayUrl);
    setToken(normalized.token);
    setPassword(pwd);
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);
    await SecureStore.deleteItemAsync(LEGACY_PASSWORD_KEY);
    // keep gateway url? clear to default for clean state
    await SecureStore.deleteItemAsync(LEGACY_GATEWAY_KEY);
    setGatewayUrl(DEFAULT_GATEWAY_URL);
    setToken('');
    setPassword(DEFAULT_PASSWORD);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      gatewayUrl,
      token,
      password,
      isLoading,
      isConfigured: Boolean(gatewayUrl),
      isAuthenticated: Boolean(token),
      saveConnection,
      logout,
      refresh,
    }),
    [gatewayUrl, token, password, isLoading, saveConnection, logout, refresh],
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
        password: (parsed.password || DEFAULT_PASSWORD).trim(),
      };
    }

    const legacyGateway = (await SecureStore.getItemAsync(LEGACY_GATEWAY_KEY)) || DEFAULT_GATEWAY_URL;
    const legacyToken = (await SecureStore.getItemAsync(LEGACY_TOKEN_KEY)) || '';
    const legacyPassword = (await SecureStore.getItemAsync(LEGACY_PASSWORD_KEY)) || DEFAULT_PASSWORD;
    return {
      gatewayUrl: normalizeGatewayUrl(legacyGateway),
      token: legacyToken.trim(),
      password: legacyPassword.trim(),
    };
  } catch {
    return { gatewayUrl: DEFAULT_GATEWAY_URL, token: '', password: DEFAULT_PASSWORD };
  }
}
