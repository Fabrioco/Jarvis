import { Link, Stack } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Não encontrado' }} />
      <View className="flex-1 items-center justify-center bg-bg px-6">
        <Text className="text-2xl font-bold text-fg">Tela não encontrada</Text>
        <Text className="mt-2 text-center text-sm text-fg-muted">
          A rota solicitada não existe.
        </Text>
        <Link href="/jarvis" asChild>
          <Pressable className="mt-6 rounded-xl border border-border bg-surface px-4 py-3">
            <Text className="text-sm font-medium text-fg">Ir para o início</Text>
          </Pressable>
        </Link>
      </View>
    </>
  );
}
