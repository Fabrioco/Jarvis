import { useState, useEffect, useCallback, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';

type Settings = {
  gatewayUrl: string;
  model: string;
  token: string;
  voiceEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
};

const DEFAULT_SETTINGS: Settings = {
  gatewayUrl: 'http://127.0.0.1:20128',
  model: 'omniroute/free',
  token: '',
  voiceEnabled: true,
  theme: 'system',
};

const STORAGE_KEY = 'jarvis_settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const initializedRef = useRef(false);

  const loadSettings = useCallback(async () => {
    try {
      const stored = await SecureStore.getItemAsync(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings(prev => ({ ...prev, ...parsed }));
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  }, []);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    loadSettings().then(() => {
      // Use setTimeout to defer the state update to the next tick
      setTimeout(() => setIsLoading(false), 0);
    });
  }, [loadSettings]);

  const saveSettings = useCallback(async (newSettings: Partial<Settings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(updated));
      setSettings(updated);
    } catch (err) {
      console.error('Failed to save settings:', err);
      throw err;
    }
  }, [settings]);

  const updateSetting = useCallback(async <K extends keyof Settings>(key: K, value: Settings[K]) => {
    await saveSettings({ [key]: value });
  }, [saveSettings]);

  const clearSettings = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
      setSettings(DEFAULT_SETTINGS);
    } catch (err) {
      console.error('Failed to clear settings:', err);
    }
  }, []);

  return {
    settings,
    isLoading,
    saveSettings,
    updateSetting,
    clearSettings,
  };
}