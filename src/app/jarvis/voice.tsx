import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Screen } from '@/components/jarvis/screen';
import { VoiceWave } from '@/components/jarvis/voice-wave';
import { JarvisSkiaCore } from '@/components/jarvis/jarvis-skia-core';
import { MicButton } from '@/components/jarvis/mic-button';
import { useVoice } from '@/hooks';

export default function VoiceScreen() {
  const router = useRouter();
  const {
    isListening,
    transcript,
    isSpeaking,
    error,
    startListening,
    stopListening,
    speak,
    connectSocket,
  } = useVoice();

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  React.useEffect(() => {
    // Avoid noisy socket errors in Expo Go when no gateway is configured.
    connectSocket();
  }, [connectSocket]);

  React.useEffect(() => {
    if (transcript && !isListening) {
      // Auto-speak the transcript when recognition finishes
      speak(transcript);
    }
  }, [transcript, isListening, speak]);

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
          <View className={`h-1.5 w-1.5 rounded-full ${isListening ? 'bg-success' : 'bg-fg-muted'}`} />
          <Text className="text-[10px] font-mono text-fg-muted">
            {isListening ? 'escutando' : 'standby'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>
        <View className="items-center gap-3 rounded-2xl border border-border bg-surface/60 px-4 py-6">
          <JarvisSkiaCore />
          <VoiceWave listening={isListening} />

          <Text className="text-2xl font-bold text-fg">
            {isListening ? 'Ouvindo…' : 'Pressione para falar'}
          </Text>
          <Text className="max-w-[260px] text-center text-xs leading-relaxed text-fg-muted">
            {isListening
              ? 'Fale algo como: "Jarvis, roda os testes do FilaDoDia".'
              : 'Toque no botão para iniciar. No Expo Go, a voz usa simulação (STT real requer Development Build).'}
          </Text>

          <MicButton
            listening={isListening}
            onPress={handleToggleListening}
            accessibilityLabel={isListening ? 'Parar escuta' : 'Iniciar escuta'}
          />

          {error && (
            <Text className="text-sm text-danger text-center">
              {error}
            </Text>
          )}
        </View>

        <View className="flex-row items-center">
          <Text className="flex-1 text-xs font-semibold text-fg-muted uppercase tracking-wider">
            Transcrição
          </Text>
          <Text className="text-[10px] font-mono text-fg-muted">
            {isListening ? 'ao vivo' : 'finalizada'}
          </Text>
        </View>

        <View className="gap-2">
          <View
            className="
              max-w-[88%] rounded-2xl px-4 py-2.5
              self-start rounded-bl-md border border-border bg-surface
            "
          >
            <Text className="mb-1 text-[9px] font-mono uppercase tracking-wider text-fg-muted/70">
              você
            </Text>
            <Text className="text-sm leading-relaxed text-fg">
              {transcript || (isListening ? 'Aguardando fala…' : 'Nenhuma transcrição')}
            </Text>
          </View>

          {transcript && !isListening && (
            <View
              className="
                max-w-[88%] rounded-2xl px-4 py-2.5
                self-end rounded-br-md bg-primary
              "
            >
              <Text className="mb-1 text-[9px] font-mono uppercase tracking-wider text-on-primary/70">
                jarvis
              </Text>
              <Text className="text-sm leading-relaxed text-on-primary">
                Processando: &ldquo;{transcript}&rdquo;
              </Text>
            </View>
          )}
        </View>

        <Text className="text-xs font-semibold text-fg-muted uppercase tracking-wider">
          Sugestões de comando
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {[
            'Jarvis, roda os testes do FilaDoDia',
            'Jarvis, status do gateway',
            'Jarvis, abre o terminal',
            'Jarvis, lista sessões recentes',
            'Jarvis, resuma a última sessão',
          ].map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => {
                // In a real app, this would send the command via socket
                console.log('Suggestion:', suggestion);
              }}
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