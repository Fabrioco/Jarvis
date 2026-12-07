import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Screen } from '@/components/jarvis/screen';
import { VoiceWave } from '@/components/jarvis/voice-wave';
import { MOCK_VOICE_SUGGESTIONS, MOCK_VOICE_TRANSCRIPT } from '@/lib/mock-data';

export default function VoiceScreen() {
  const router = useRouter();
  const [listening, setListening] = React.useState(false);

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-border bg-surface/80 z-10">
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Ionicons name="arrow-back-outline" size={20} color="var(--color-fg-secondary)" />
        </Pressable>
        <Text className="flex-1 text-lg font-bold tracking-tight text-fg">Voz</Text>
        <View className="flex-row items-center gap-1.5 rounded-full border border-border px-2.5 py-1">
          <View className={`h-1.5 w-1.5 rounded-full ${listening ? 'bg-success' : 'bg-fg-muted'}`} />
          <Text className="text-[10px] font-mono text-fg-muted">
            {listening ? 'escutando' : 'standby'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>
        <View className="items-center gap-3 rounded-2xl border border-border bg-surface/60 px-4 py-6">
          <VoiceWave listening={listening} />

          <Text className="text-2xl font-bold text-fg">
            {listening ? 'Ouvindo…' : 'Pressione para falar'}
          </Text>
          <Text className="max-w-[260px] text-center text-xs leading-relaxed text-fg-muted">
            {listening
              ? 'Fale algo como: "Jarvis, roda os testes do FilaDoDia".'
              : 'Modo voz simulado. Nenhum áudio é capturado nesta versão.'}
          </Text>

          <Pressable
            onPress={() => setListening((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={listening ? 'Parar escuta' : 'Iniciar escuta'}
            className={`mt-2 h-20 w-20 items-center justify-center rounded-full ${listening ? 'bg-danger' : 'bg-primary'}`}
          >
            <Ionicons
              name={listening ? 'mic-off-outline' : 'mic-outline'}
              size={28}
              color="var(--color-on-primary)"
            />
          </Pressable>
        </View>

        <View className="flex-row items-center">
          <Text className="flex-1 text-xs font-semibold text-fg-muted uppercase tracking-wider">
            Transcrição simulada
          </Text>
          <Text className="text-[10px] font-mono text-fg-muted">mock</Text>
        </View>

        <View className="gap-2">
          {MOCK_VOICE_TRANSCRIPT.map((entry) => {
            const isUser = entry.speaker === 'user';
            return (
              <View
                key={entry.id}
                className={`
                  max-w-[88%] rounded-2xl px-4 py-2.5
                  ${isUser
                    ? 'self-end rounded-br-md bg-primary'
                    : 'self-start rounded-bl-md border border-border bg-surface'}
                `}
              >
                <Text className="mb-1 text-[9px] font-mono uppercase tracking-wider text-fg-muted/70">
                  {isUser ? 'você' : 'jarvis'}
                </Text>
                <Text className={`text-sm leading-relaxed ${isUser ? 'text-on-primary' : 'text-fg'}`}>
                  {entry.text}
                </Text>
              </View>
            );
          })}
        </View>

        <Text className="text-xs font-semibold text-fg-muted uppercase tracking-wider">
          Sugestões de comando
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {MOCK_VOICE_SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => setListening(true)}
              accessibilityRole="button"
              accessibilityLabel={`Sugestão: ${suggestion}`}
              className="flex-row items-center gap-1.5 rounded-full border border-border bg-surface/60 px-3 py-1.5"
            >
              <Ionicons name="sparkles-outline" size={12} color="var(--color-accent)" />
              <Text className="text-[11px] text-fg-secondary">{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
