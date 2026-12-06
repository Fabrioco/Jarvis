import { View } from 'react-native';

type Props = {
  listening?: boolean;
};

const BAR_HEIGHTS = [10, 18, 26, 34, 42, 34, 46, 30, 22, 38, 48, 36, 26, 40, 32, 20, 28, 16, 22, 12];

export function VoiceWave({ listening = false }: Props) {
  return (
    <View className="h-16 flex-row items-center justify-center gap-1.5">
      {BAR_HEIGHTS.map((height, i) => (
        <View
          key={i}
          style={{ height: listening ? height : Math.max(6, Math.round(height * 0.3)) }}
          className={`
            w-1.5 rounded-full
            ${listening ? 'bg-brand-400 animate-pulse' : 'bg-slate-700'}
          `}
        />
      ))}
    </View>
  );
}
