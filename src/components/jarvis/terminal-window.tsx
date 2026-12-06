import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import type { TerminalLine, TerminalLineKind } from '@/lib/mock-data';

type Props = {
  lines: TerminalLine[];
  placeholder?: string;
  onSend?: (text: string) => void;
};

const LINE_STYLES: Record<TerminalLineKind, string> = {
  command: 'text-slate-100',
  output: 'text-slate-300',
  success: 'text-emerald-400',
  error: 'text-rose-400',
  muted: 'text-slate-500',
};

export function TerminalWindow({ lines, placeholder = 'Digite um comando…', onSend }: Props) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    const text = input.trim();
    if (!text || !onSend) return;
    onSend(text);
    setInput('');
  };

  return (
    <View className="flex-1 flex-col min-h-0">
      <View className="flex-row items-center gap-2 px-3 py-2 border-b border-slate-800/60 bg-slate-900/40 z-10">
        <Ionicons name="terminal-outline" size={16} color="#64748b" />
        <Text className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
          jarvis@local
        </Text>
        <View className="flex-1" />
        <View className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        <Text className="text-[10px] font-mono text-emerald-400">mock</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {lines.map((line) =>
          line.kind === 'command' ? (
            <View key={line.id} className="mb-1 flex-row gap-2">
              <Text className="text-sm font-mono text-emerald-400">$</Text>
              <Text className="flex-1 text-sm font-mono text-slate-100">{line.text}</Text>
            </View>
          ) : (
            <Text
              key={line.id}
              className={`mb-1 text-sm font-mono ${LINE_STYLES[line.kind]}`}
            >
              {line.text}
            </Text>
          ),
        )}
        <View className="h-8" />
      </ScrollView>

      <View className="flex-row items-center gap-2 px-4 py-3 border-t border-slate-800 bg-slate-950/90 z-20 shadow-[0_-4px_12px_rgba(0,0,0,0.4)]">
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={placeholder}
          placeholderTextColor="#64748b"
          returnKeyType="send"
          onSubmitEditing={handleSend}
          className="flex-1 rounded-xl border border-slate-800 bg-transparent px-3 py-2.5 text-sm text-slate-100"
        />
        <Pressable
          onPress={handleSend}
          accessibilityRole="button"
          accessibilityLabel="Executar comando"
          className="h-10 w-10 items-center justify-center rounded-xl bg-brand-600"
        >
          <Ionicons name="send-outline" size={18} color="#ffffff" />
        </Pressable>
      </View>
    </View>
  );
}
