import { Stack } from 'expo-router';

export default function JarvisLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#020617' },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="terminal" />
      <Stack.Screen name="voice" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
