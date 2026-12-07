import { Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from '@/components/jarvis/theme';

type SessionFilter = 'all' | 'ativa' | 'concluída' | 'falhou';

const FILTERS: { key: SessionFilter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'ativa', label: 'Ativas' },
  { key: 'concluída', label: 'Concluídas' },
  { key: 'falhou', label: 'Falhas' },
];

export function SessionFilters({ onFilterChange }: { onFilterChange: (filter: SessionFilter) => void }) {
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];
  const [activeFilter, setActiveFilter] = useState<SessionFilter>('all');

  const handlePress = (filter: SessionFilter) => {
    setActiveFilter(filter);
    onFilterChange(filter);
  };

  return (
    <View className="flex-row gap-2 mb-3" aria-label="Filtrar sessões">
      {FILTERS.map(({ key, label }) => {
        const isActive = activeFilter === key;
        return (
          <Pressable
            key={key}
            onPress={() => handlePress(key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Filtrar por ${label}`}
            className={`rounded-full px-3 py-1.5 ${isActive ? '' : 'border border-border'}`}
            style={{
              backgroundColor: isActive ? hex.primary : 'transparent',
            }}
          >
            <Text
              className={`text-[11px] font-medium ${isActive ? 'text-on-primary' : 'text-fg-secondary'}`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}