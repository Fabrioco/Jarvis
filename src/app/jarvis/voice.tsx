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
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-slate-800/60 bg-slate-900/40 z-10">
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
        >
          <Ionicons name="arrow-back-outline" size={20} color="#cbd5e1" />
        </Pressable>
        <Text className="flex-1 text-lg font-bold tracking-tight text-slate-100">Voz</Text>
        <View className="flex-row items-center gap-1.5 rounded-full border border-slate-700 px-2.5 py-1">
          <View className={`h-1.5 w-1.5 rounded-full ${listening ? 'bg-emerald-400' : 'bg-slate-600'}`} />
          <Text className="text-[10px] font-mono text-slate-400">
            {listening ? 'escutando' : 'standby'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>
        <View className="items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-6">
          <VoiceWave listening={listening} />

          <Text className="text-2xl font-bold text-slate-100">
            {listening ? 'Ouvindo…' : 'Pressione para falar'}
          </Text>
          <Text className="max-w-[260px] text-center text-xs leading-relaxed text-slate-400">
            {listening
              ? 'Fale algo como: “Jarvis, roda os testes do FilaDoDia”.'
              : 'Modo voz simulado. Nenhum áudio é capturado nesta versão.'}
          </Text>

          <Pressable
            onPress={() => setListening((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={listening ? 'Parar escuta' : 'Iniciar escuta'}
            className={`
              mt-2 h-20 w-20 items-center justify-center rounded-full
              ${listening ? 'bg-rose-500' : 'bg-brand-600'}
            `}
          >
            <Ionicons
              name={listening ? 'mic-off-outline' : 'mic-outline'}
              size={28}
              color="#ffffff"
            />
          </Pressable>
        </View>

        <View className="flex-row items-center">
          <Text className="flex-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Transcrição simulada
          </Text>
          <Text className="text-[10px] font-mono text-slate-600">mock</Text>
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
                    ? 'self-end rounded-br-md bg-brand-600'
                    : 'self-start rounded-bl-md border border-slate-800 bg-slate-900'}
                `}
              >
                <Text className="mb-1 text-[9px] font-mono uppercase tracking-wider text-slate-300/70">
                  {isUser ? 'você' : 'jarvis'}
                </Text>
                <Text className={`text-sm leading-relaxed ${isUser ? 'text-white' : 'text-slate-100'}`}>
                  {entry.text}
                </Text>
              </View>
            );
          })}
        </View>

        <Text className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Sugestões de comando
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {MOCK_VOICE_SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => setListening(true)}
              accessibilityRole="button"
              accessibilityLabel={`Sugestão: ${suggestion}`}
              className="flex-row items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1.5"
            >
              <Ionicons name="sparkles-outline" size={12} color="#60b8fa" />
              <Text className="text-[11px] text-slate-300">{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
