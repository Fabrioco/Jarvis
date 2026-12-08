import '../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';

import { ThemeProvider } from '@/lib/theme';
import { PreferencesProvider } from '@/lib/preferences';
import { AuthProvider } from '@/lib/auth';

void SplashScreen.preventAutoHideAsync().catch(() => {
  // ignore: splash may already be controlled
});

export default function RootLayout() {
  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {
      // ignore: splash may already be hidden
    });
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <ThemeProvider>
        <PreferencesProvider>
          <AuthProvider>
            <Stack
              screenOptions={{
                headerShown: false,
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="connect" />
              <Stack.Screen name="jarvis" />
              <Stack.Screen name="+not-found" />
            </Stack>
          </AuthProvider>
        </PreferencesProvider>
      </ThemeProvider>
    </>
  );
}
