import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { TerminalWindow } from '@/components/jarvis/terminal-window';
import { Screen } from '@/components/jarvis/screen';
import { useTerminal } from '@/hooks';
import { MOCK_TERMINAL_LINES, type TerminalLine } from '@/lib/mock-data';

export default function TerminalScreen() {
  const {
    lines: socketLines,
    isConnected,
    sendCommand,
    clear,
  } = useTerminal();

  const [localLines, setLocalLines] = React.useState<TerminalLine[]>(MOCK_TERMINAL_LINES);
  const [useMock, setUseMock] = React.useState(true);

  const handleSend = (text: string) => {
    const stamp = Date.now();
    const newLines: TerminalLine[] = [
      { id: `cmd-${stamp}`, kind: 'command', text },
      {
        id: `out-${stamp}`,
        kind: 'muted',
        text: useMock
          ? 'mock: comando registrado na sessão local (sem execução real)'
          : 'enviando...',
      },
    ];

    setLocalLines((prev) => [...prev, ...newLines]);

    if (!useMock) {
      sendCommand(text);
    }
  };

  const handleClear = () => {
    if (useMock) {
      setLocalLines([]);
    } else {
      clear();
    }
  };

  const handleToggleMock = () => {
    setUseMock((v) => !v);
  };

  const displayLines = useMock ? localLines : socketLines;

  return (
    <Screen className="bg-bg">
      <TerminalWindow
        lines={displayLines}
        onSend={handleSend}
        placeholder={useMock ? 'Digite um comando…' : 'Conectado - digite um comando…'}
      />
      <View className="flex-row items-center justify-between px-4 py-2 border-t border-border bg-surface/80">
        <Pressable
          onPress={handleClear}
          className="flex-row items-center gap-1.5 text-sm text-fg-muted"
        >
          <Ionicons name="trash-outline" size={16} />
          <Text>Limpar</Text>
        </Pressable>
        <Pressable
          onPress={handleToggleMock}
          className={`flex-row items-center gap-1.5 px-2 py-1 rounded-full border ${
            useMock ? 'bg-primary/10 border-primary text-primary' : 'bg-surface border-border text-fg-secondary'
          }`}
        >
          <Ionicons name={useMock ? 'flask-outline' : 'wifi-outline'} size={14} />
          <Text className="text-[11px] font-mono">{useMock ? 'Mock' : 'Conectado'}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}