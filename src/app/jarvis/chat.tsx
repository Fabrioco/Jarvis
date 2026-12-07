import React from 'react';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { MessageBubble } from '@/components/jarvis/message-bubble';
import { MessageInput } from '@/components/jarvis/message-input';
import { Screen } from '@/components/jarvis/screen';
import { MOCK_MESSAGES, MOCK_REPLY, type JarvisMessage } from '@/lib/mock-data';

const timeNow = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

export default function ChatScreen() {
  const router = useRouter();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const replyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [messages, setMessages] = React.useState<JarvisMessage[]>(MOCK_MESSAGES);
  const [draft, setDraft] = React.useState('');
  const [sending, setSending] = React.useState(false);

  React.useEffect(
    () => () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    },
    [],
  );

  const handleSend = () => {
    const text = draft.trim();
    if (!text || sending) return;

    const id = `u-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id, role: 'user', content: text, createdAt: timeNow() },
    ]);
    setDraft('');
    setSending(true);

    replyTimer.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', content: MOCK_REPLY, createdAt: timeNow() },
      ]);
      setSending(false);
    }, 900);
  };

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-border bg-surface/80 z-10">
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Ionicons name="arrow-back-outline" size={20} color="var(--color-fg-secondary)" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-lg font-bold tracking-tight text-fg">Conversa</Text>
          <View className="flex-row items-center gap-1.5">
            <View className="h-1.5 w-1.5 rounded-full bg-success" />
            <Text className="text-[10px] font-mono text-fg-muted">omniroute/free · mock</Text>
          </View>
        </View>
        <View className="rounded-full border border-border px-2.5 py-1">
          <Text className="text-[10px] font-mono text-fg-muted">{messages.length} msgs</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {sending ? (
          <View className="mb-2 flex-row items-center gap-2 self-start rounded-2xl border border-border bg-surface px-4 py-2.5">
            <Ionicons name="ellipsis-horizontal" size={14} color="var(--color-fg-muted)" />
            <Text className="text-xs font-mono text-fg-muted">Jarvis está digitando…</Text>
          </View>
        ) : null}
      </ScrollView>

      <MessageInput
        value={draft}
        onChangeText={setDraft}
        onSend={handleSend}
        sending={sending}
        placeholder="Escreva uma mensagem…"
      />
    </Screen>
  );
}
