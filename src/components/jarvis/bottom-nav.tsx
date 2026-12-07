import React from 'react';
import { Pressable, Text, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useMotion } from '@/lib/motion';
import { SEMANTIC_HEX, SPRING_PRESS } from './theme';
import { useTheme } from '@/lib/theme';

type TabItem = {
  id: string;
  label: string;
  icon: string;
  route: string;
};

const TABS: TabItem[] = [
  { id: 'chat', label: 'Conversar', icon: 'chatbubble-ellipses-outline', route: '/jarvis/chat' },
  { id: 'terminal', label: 'Terminal', icon: 'terminal-outline', route: '/jarvis/terminal' },
  { id: 'voice', label: 'Voz', icon: 'mic-outline', route: '/jarvis/voice' },
  { id: 'settings', label: 'Ajustes', icon: 'settings-outline', route: '/jarvis/settings' },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function NavTab({
  tab,
  active,
  color,
  muted,
  onPress,
}: {
  tab: TabItem;
  active: boolean;
  color: string;
  muted: string;
  onPress: () => void;
}) {
  const { reduced } = useMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        if (!reduced) scale.set(withSpring(0.94, SPRING_PRESS));
      }}
      onPressOut={() => {
        if (!reduced) scale.set(withSpring(1, SPRING_PRESS));
      }}
      accessibilityRole="button"
      accessibilityLabel={tab.label}
      className={`flex-col items-center justify-center rounded-xl px-3 py-1.5 ${
        active ? 'bg-surface/60 border border-border' : ''
      }`}
      style={style}
    >
      <Ionicons name={tab.icon as any} size={22} color={active ? color : muted} />
      <Text className={`mt-0.5 text-[13px] font-medium ${active ? 'text-fg' : 'text-fg-secondary'}`}>
        {tab.label}
      </Text>
    </AnimatedPressable>
  );
}

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];
  const tint = mode === 'dark' ? 'dark' : 'light';

  return (
    <View className="absolute bottom-0 left-0 right-0 z-50 border-t border-border overflow-hidden">
      <BlurView intensity={Platform.OS === 'ios' ? 45 : 20} tint={tint}>
        <View className="flex-row items-center justify-around px-4 pb-6 pt-2">
          {TABS.map((tab) => {
            const isActive = pathname === tab.route || (tab.route === '/jarvis/chat' && pathname === '/jarvis');
            return (
              <NavTab
                key={tab.id}
                tab={tab}
                active={isActive}
                color={hex.fg}
                muted={hex['fg-muted']}
                onPress={() => router.push(tab.route as any)}
              />
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}
