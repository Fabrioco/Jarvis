import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

export default function JarvisLayout() {
  const dark = useColorScheme() === 'dark';

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: dark ? '#020617' : '#f8fafc' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="chat" />
        <Stack.Screen name="terminal" />
        <Stack.Screen name="voice" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
  );
}
