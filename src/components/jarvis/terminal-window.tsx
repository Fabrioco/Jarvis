import { Ionicons } from '@expo/vector-icons';
import { useState, useRef } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from '@/components/jarvis/theme';

import type { TerminalLine, TerminalLineKind } from '@/lib/mock-data';


const LINE_STYLES: Record<TerminalLineKind, string> = {
  command: 'text-fg',
  output: 'text-fg-secondary',
  success: 'text-success',
  error: 'text-danger',
  muted: 'text-fg-muted',
};

export interface TerminalCommand {
  name: string;
  description: string;
  usage?: string;
}

const AVAILABLE_COMMANDS: TerminalCommand[] = [
  { name: 'help', description: 'Mostra comandos disponíveis' },
  { name: 'create-cmd', description: 'Cria um novo comando personalizado', usage: '/create-cmd <nome> <comando>' },
  { name: 'ls', description: 'Lista arquivos do diretório atual' },
  { name: 'cd', description: 'Muda de diretório', usage: 'cd <caminho>' },
  { name: 'pwd', description: 'Mostra diretório atual' },
  { name: 'clear', description: 'Limpa o terminal' },
  { name: 'history', description: 'Mostra histórico de comandos' },
  { name: 'opencode', description: 'Executa comando no OpenCode', usage: 'opencode <prompt>' },
  { name: 'status', description: 'Status do gateway e modelo' },
  { name: 'sessions', description: 'Lista sessões recentes' },
];

type Props = {
  lines: TerminalLine[];
  placeholder?: string;
  onSend?: (text: string) => void;
};

export function TerminalWindow({ lines, placeholder = 'Digite um comando…', onSend }: Props) {
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredCommands, setFilteredCommands] = useState<TerminalCommand[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<any>(null);
  const listRef = useRef<FlatList<TerminalCommand>>(null);

  const handleInputChange = (text: string) => {
    setInput(text);
    // Reset selection when new suggestions appear
    if (showSuggestions) {
      setSelectedIndex(0);
    }

    // Check for "/" trigger
    const lastSlashIndex = text.lastIndexOf('/');
    if (lastSlashIndex !== -1 && lastSlashIndex === text.length - 1 || text.includes('/')) {
      // Find the word after last "/" or space
      const beforeCursor = text.slice(0, text.length);
      const match = beforeCursor.match(/\/(\S*)$/);
      
      if (match) {
        const query = match[1].toLowerCase();
        const filtered = AVAILABLE_COMMANDS.filter(cmd => 
          cmd.name.toLowerCase().startsWith(query)
        );
        setFilteredCommands(filtered);
        setShowSuggestions(filtered.length > 0);
        setSelectedIndex(0);
      } else if (beforeCursor.endsWith('/')) {
        // Just typed "/"
        setFilteredCommands(AVAILABLE_COMMANDS);
        setShowSuggestions(true);
        setSelectedIndex(0);
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || !onSend) return;
    onSend(text);
    setInput('');
    setShowSuggestions(false);
  };

  const selectCommand = (cmd: TerminalCommand) => {
    // Replace the last word (after /) with the command name
    const beforeCursor = input;
    const replaced = beforeCursor.replace(/\/(\S*)$/, `/${cmd.name} `);
    setInput(replaced);
    setShowSuggestions(false);
    // Input retains focus automatically
  };

  const handleKeyPress = (e: any) => {
    if (!showSuggestions || filteredCommands.length === 0) return;

    if (e.nativeEvent.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
    } else if (e.nativeEvent.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.nativeEvent.key === 'Enter' || e.nativeEvent.key === 'Tab') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        selectCommand(filteredCommands[selectedIndex]);
      }
    } else if (e.nativeEvent.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const renderSuggestion = ({ item, index }: { item: TerminalCommand; index: number }) => {
    const isSelected = index === selectedIndex;
    return (
      <Pressable
        onPress={() => selectCommand(item)}
        className={`flex-row items-center gap-2 px-3 py-2 ${isSelected ? 'bg-primary/15' : ''}`}
        style={{ backgroundColor: isSelected ? hex.primary + '15' : 'transparent' }}
      >
        <Text className="text-sm font-mono text-fg" style={{ minWidth: 80 }}>
          /{item.name}
        </Text>
        <Text className="text-sm text-fg-muted flex-1">{item.description}</Text>
        {item.usage && (
          <Text className="text-[10px] font-mono text-fg-muted/60">{item.usage}</Text>
        )}
      </Pressable>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={0}
      className="bg-bg"
    >
      <View className="flex-1 flex-col min-h-0">
        <View className="flex-row items-center gap-2 px-3 py-2 border-b border-border bg-surface/80 z-10">
          <Ionicons name="terminal-outline" size={16} color="var(--color-fg-muted)" />
          <Text className="text-[11px] font-mono text-fg-muted uppercase tracking-widest">
            jarvis@local
          </Text>
          <View className="flex-1" />
          <View className="h-1.5 w-1.5 rounded-full bg-success" />
          <Text className="text-[10px] font-mono text-success">mock</Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {lines.map((line) =>
            line.kind === 'command' ? (
              <View key={line.id} className="mb-1 flex-row gap-2">
                <Text className="text-sm font-mono text-success">$</Text>
                <Text className="flex-1 text-sm font-mono text-fg">{line.text}</Text>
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

        {/* Suggestions Dropdown - inline above input */}
        {showSuggestions && filteredCommands.length > 0 && (
          <View
            className="border-t border-border bg-surface"
            style={{ borderColor: hex.border }}
          >
            <View className="px-2 py-1 border-b border-border">
              <Text className="text-[10px] font-mono text-fg-muted uppercase tracking-wider">
                {filteredCommands.length} comando{filteredCommands.length !== 1 ? 's' : ''} encontrado{filteredCommands.length !== 1 ? 's' : ''}
              </Text>
            </View>
            <FlatList
              ref={listRef}
              data={filteredCommands}
              renderItem={renderSuggestion}
              keyExtractor={(item) => item.name}
              style={{ maxHeight: 200 }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 8 }}
            />
          </View>
        )}

        <View className="flex-row items-center gap-2 px-4 py-3 border-t border-border bg-bg/90 z-20">
          <TextInput
            ref={inputRef}
            value={input}
            onChangeText={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            placeholderTextColor="var(--color-fg-muted)"
            returnKeyType="done"
            onSubmitEditing={handleSend}
            className="flex-1 rounded-xl border border-border bg-transparent px-3 py-2.5 text-sm text-fg"
          />
          <Pressable
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Executar comando"
            className="h-10 w-10 items-center justify-center rounded-xl bg-primary"
          >
            <Ionicons name="send-outline" size={18} color="var(--color-on-primary)" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}