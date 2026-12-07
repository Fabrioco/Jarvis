import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useMotion } from '@/lib/motion';
import { MonoText } from './mono-text';
import { PulseDot } from './pulse-dot';
import { useTheme } from '@/lib/theme';
import { SPRING_PRESS, SEMANTIC_HEX } from './theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function Sigil() {
  return (
    <View className="h-9 w-9 items-center justify-center">
      <View className="h-8 w-8 rounded-lg border border-border" />
      <Text className="absolute text-[18px] font-bold text-fg">J</Text>
    </View>
  );
}

export function JarvisHeader() {
  const router = useRouter();
  const { mode } = useTheme();
  const { reduced } = useMotion();
  const hex = SEMANTIC_HEX[mode];
  const settingsScale = useSharedValue(1);
  const settingsStyle = useAnimatedStyle(() => ({ transform: [{ scale: settingsScale.value }] }));

  return (
    <View className="flex-row items-center gap-2.5 px-4 py-3">
      <Sigil />

      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-[16px] font-semibold tracking-[0.22em] text-fg">JARVIS</Text>
          <View className="rounded border border-border px-1 py-px">
            <MonoText className="text-[8px] tracking-[0.08em] text-fg-muted/70">v1.0</MonoText>
          </View>
        </View>
        <View className="mt-1 flex-row items-center gap-1.5">
          <MonoText className="text-[8px] uppercase tracking-[0.3em] text-fg-muted">
            Central de Comando
          </MonoText>
          <View className="h-2 w-px bg-border" />
          <MonoText className="text-[8px] tracking-[0.12em] text-fg-muted/45">SDK.58</MonoText>
        </View>
      </View>

      <View className="flex-row items-center gap-0.5 rounded-full border border-border bg-surface/70 py-1 pl-1 pr-2">
        <PulseDot size={4} color={hex.success} />
        <MonoText className="text-[8px] tracking-[0.14em] text-success">ONLINE</MonoText>
      </View>

      <AnimatedPressable
        onPress={() => router.push('/jarvis/settings' as any)}
        onPressIn={() => {
          if (!reduced) settingsScale.set(withSpring(0.94, SPRING_PRESS));
        }}
        onPressOut={() => {
          if (!reduced) settingsScale.set(withSpring(1, SPRING_PRESS));
        }}
        accessibilityRole="button"
        accessibilityLabel="Abrir configurações"
        hitSlop={6}
        android_ripple={{ color: hex.primary }}
        className="h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface/70"
        style={settingsStyle}
      >
        <Ionicons name="options-outline" size={17} color={hex['fg-muted']} />
      </AnimatedPressable>
    </View>
  );
}
