import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { MonoText } from './mono-text';
import { PulseDot } from './pulse-dot';
import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from './theme';

type ActiveTask = {
  title: string;
  project: string;
  command: string;
  elapsed: string;
  status: 'running' | 'success' | 'error';
};

const MOCK_ACTIVE_TASK: ActiveTask = {
  title: 'Corrigir validação do login',
  project: 'FilaDoDia',
  command: 'bun test --watch',
  elapsed: '3m 42s',
  status: 'running',
};

export function ActiveTaskTicker() {
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];

  const statusConfig = {
    running: { color: hex.accent, label: 'EXECUTANDO', pulse: true },
    success: { color: hex.success, label: 'CONCLUÍDO', pulse: false },
    error: { color: hex.danger, label: 'ERRO', pulse: false },
  }[MOCK_ACTIVE_TASK.status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver detalhes da tarefa: ${MOCK_ACTIVE_TASK.title}`}
      className="rounded-xl border border-border bg-surface overflow-hidden"
      style={{ borderColor: hex.border }}
    >
      <View className="flex-row items-center gap-3 p-3">
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="terminal-outline" size={14} color={hex.accent} />
              <MonoText className="text-[9px] uppercase tracking-[0.14em]" style={{ color: hex.accent }}>
                LIVE
              </MonoText>
            </View>
            <PulseDot size={5} color={statusConfig.color} />
            <MonoText className="text-[9px] uppercase tracking-[0.14em]" style={{ color: statusConfig.color }}>
              {statusConfig.label}
            </MonoText>
          </View>
          <Text className="mt-1 text-[13px] font-medium text-fg" numberOfLines={1}>
            {MOCK_ACTIVE_TASK.title}
          </Text>
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <MonoText className="text-[8px] uppercase tracking-[0.14em] text-fg-muted">
              {MOCK_ACTIVE_TASK.project}
            </MonoText>
            <View className="h-[2px] w-[2px] rounded-full bg-fg-muted/50" />
            <MonoText className="text-[9px] font-mono tracking-[0.1em]" style={{ color: hex['fg-muted'] }}>
              {MOCK_ACTIVE_TASK.elapsed}
            </MonoText>
          </View>
        </View>

        <View className="flex-1 min-w-0 px-2 py-1.5 rounded-lg" style={{ backgroundColor: hex.accent + '12' }}>
          <MonoText className="text-[10px] text-fg" numberOfLines={1}>
            $ {MOCK_ACTIVE_TASK.command}
          </MonoText>
        </View>

        <Ionicons name="chevron-forward" size={18} color={hex['fg-muted']} />
      </View>
    </Pressable>
  );
}