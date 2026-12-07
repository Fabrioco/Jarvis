import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, LinearTransition } from 'react-native-reanimated';

import type { JarvisMessage } from '@/lib/mock-data';
import { DURATION } from '@/lib/motion';

type Props = {
  message: JarvisMessage;
};

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  if (message.role === 'tool') {
    return (
      <Animated.View
        entering={FadeInDown.duration(DURATION.base)}
        layout={LinearTransition.springify().damping(18).stiffness(180)}
        className="mb-2 flex-row items-center gap-2 self-start rounded-lg border border-border bg-surface/60 px-3 py-2"
      >
        <Ionicons name="terminal-outline" size={12} color="var(--color-fg-muted)" />
        <Text className="text-[11px] font-mono text-fg-muted">{message.content}</Text>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      entering={(isUser ? FadeInUp : FadeInDown).duration(DURATION.base)}
      layout={LinearTransition.springify().damping(18).stiffness(180)}
      className={`mb-2 max-w-[85%] ${isUser ? 'self-end' : 'self-start'}`}
    >
      <View
        className={`
          rounded-2xl px-4 py-2.5
          ${isUser
            ? 'rounded-br-md bg-primary'
            : 'rounded-bl-md border border-border bg-surface'}
        `}
      >
        <Text className={`text-sm leading-relaxed ${isUser ? 'text-on-primary' : 'text-fg'}`}>
          {message.content}
        </Text>
      </View>
      <Text
        className={`mt-1 text-[10px] font-mono text-fg-muted ${isUser ? 'text-right' : 'text-left'}`}
      >
        {message.createdAt}
      </Text>
    </Animated.View>
  );
}
