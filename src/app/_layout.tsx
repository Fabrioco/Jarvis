import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '@/lib/theme';
import { PreferencesProvider } from '@/lib/preferences';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <ThemeProvider>
        <PreferencesProvider>
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          />
        </PreferencesProvider>
      </ThemeProvider>
    </>
  );
}
