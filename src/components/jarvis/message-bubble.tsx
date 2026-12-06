import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import type { JarvisMessage } from '@/lib/mock-data';

type Props = {
  message: JarvisMessage;
};

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  if (message.role === 'tool') {
    return (
      <View className="mb-2 flex-row items-center gap-2 self-start rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
        <Ionicons name="terminal-outline" size={12} color="#64748b" />
        <Text className="text-[11px] font-mono text-slate-400">{message.content}</Text>
      </View>
    );
  }

  return (
    <View className={`mb-2 max-w-[85%] ${isUser ? 'self-end' : 'self-start'}`}>
      <View
        className={`
          rounded-2xl px-4 py-2.5
          ${isUser
            ? 'rounded-br-md bg-brand-600'
            : 'rounded-bl-md border border-slate-800 bg-slate-900'}
        `}
      >
        <Text className={`text-sm leading-relaxed ${isUser ? 'text-white' : 'text-slate-100'}`}>
          {message.content}
        </Text>
      </View>
      <Text
        className={`mt-1 text-[10px] font-mono text-slate-600 ${isUser ? 'text-right' : 'text-left'}`}
      >
        {message.createdAt}
      </Text>
    </View>
  );
}
