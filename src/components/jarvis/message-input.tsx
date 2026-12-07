import { Ionicons } from '@expo/vector-icons';
import { Pressable, TextInput, View, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/lib/theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  sending?: boolean;
  listening?: boolean;
  placeholder?: string;
};

export function MessageInput({
  value,
  onChangeText,
  onSend,
  sending = false,
  listening = false,
  placeholder = 'Fale ou digite para o Jarvis…',
}: Props) {
  const { mode } = useTheme();
  const tint = mode === 'dark' ? 'dark' : 'light';

  return (
    <View className="border-t border-border z-20 overflow-hidden">
      <BlurView intensity={Platform.OS === 'ios' ? 40 : 20} tint={tint} className="flex-row items-end gap-2 px-4 py-3">
        {listening ? (
          <Pressable onPress={onSend} accessibilityLabel="Parar escuta" className="h-11 w-11 items-center justify-center rounded-full bg-danger">
            <Ionicons name="mic-off-outline" size={20} color="var(--color-on-primary)" />
          </Pressable>
        ) : (
          <Pressable onPress={onSend} accessibilityLabel="Enviar" disabled={sending} className="h-11 w-11 items-center justify-center rounded-full bg-primary">
            <Ionicons name={(sending ? 'reload-circle' : 'send-outline') as any} size={20} color="var(--color-on-primary)" />
          </Pressable>
        )}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="var(--color-fg-muted)"
          returnKeyType="send"
          onSubmitEditing={onSend}
          editable={!listening && !sending}
          className="flex-1 rounded-xl border border-border bg-surface/70 px-4 py-2.5 text-sm text-fg"
        />
      </BlurView>
    </View>
  );
}
