import { Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useMotion } from '@/lib/motion';
import { SEMANTIC_HEX, SPRING_PRESS } from './theme';
import { useTheme } from '@/lib/theme';

type SessionFilter = 'all' | 'ativa' | 'concluída' | 'falhou';

const FILTERS: { key: SessionFilter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'ativa', label: 'Ativas' },
  { key: 'concluída', label: 'Concluídas' },
  { key: 'falhou', label: 'Falhas' },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function FilterChip({
  label,
  active,
  onPress,
  activeBg,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  activeBg: string;
}) {
  const { reduced } = useMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        if (!reduced) scale.set(withSpring(0.96, SPRING_PRESS));
      }}
      onPressOut={() => {
        if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`Filtrar por ${label}`}
      className={`rounded-full px-3 py-1.5 ${active ? '' : 'border border-border'}`}
      style={[
        {
          backgroundColor: active ? activeBg : 'transparent',
        },
        style,
      ]}
    >
      <Text className={`text-[11px] font-medium ${active ? 'text-on-primary' : 'text-fg-secondary'}`}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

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
      {FILTERS.map(({ key, label }) => (
        <FilterChip
          key={key}
          label={label}
          active={activeFilter === key}
          onPress={() => handlePress(key)}
          activeBg={hex.primary}
        />
      ))}
    </View>
  );
}
