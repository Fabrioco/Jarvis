import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from '@/components/jarvis/theme';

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

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];

  return (
    <View className="absolute bottom-0 left-0 right-0 z-50 flex-row items-center justify-around border-t border-border bg-surface px-4 pb-6 pt-2">
      {TABS.map((tab) => {
        const isActive = pathname === tab.route || (tab.route === '/jarvis/chat' && pathname === '/jarvis');

        return (
          <Pressable
            key={tab.id}
            onPress={() => router.push(tab.route as any)}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            className={`flex-col items-center justify-center rounded-xl px-3 py-1.5 ${
              isActive ? 'bg-surface border border-border' : ''
            }`}
          >
            <Ionicons
              name={tab.icon as any}
              size={22}
              color={isActive ? hex.fg : hex['fg-muted']}
            />
            <Text
              className={`mt-0.5 text-[13px] font-medium ${
                isActive ? 'text-fg' : 'text-fg-secondary'
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
