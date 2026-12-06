import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { JarvisDeckButton } from '@/lib/jarvis';

type Props = {
  button: JarvisDeckButton;
  active: string;
  onPress: (id: string) => void;
};

export function DeckButton({ button, active, onPress }: Props) {
  const selected = active === button.id;

  return (
    <Pressable
      onPress={() => onPress(button.id)}
      accessibilityRole="button"
      accessibilityLabel={button.label}
      className={`
        flex-1
        min-h-[112px]
        rounded-2xl
        border
        p-3
        ${selected
          ? 'bg-brand-500/15 border-brand-500/50'
          : 'bg-slate-900/60 border-slate-800'}
      `}
    >
      <View
        className={`
          h-10 w-10 items-center justify-center rounded-xl
          ${selected ? 'bg-brand-500/20' : 'bg-slate-800/80'}
        `}
      >
        <Ionicons
          name={button.icon as any}
          size={22}
          color={selected ? '#60b8fa' : '#94a3b8'}
        />
      </View>
      <Text className="mt-3 text-sm font-semibold text-slate-100">{button.label}</Text>
      <Text className="mt-0.5 text-[10px] text-slate-500" numberOfLines={1}>
        {button.description}
      </Text>
    </Pressable>
  );
}
