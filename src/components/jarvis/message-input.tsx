import { Ionicons } from '@expo/vector-icons';
import { Pressable, TextInput, View } from 'react-native';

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
  return (
    <View className="flex-row items-end gap-2 px-4 py-3 border-t border-slate-800 bg-slate-950/90 z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.5)]">
      {listening ? (
        <Pressable onPress={onSend} accessibilityLabel="Parar escuta" className="h-11 w-11 items-center justify-center rounded-full bg-rose-500/90 shadow-[0_0_20px_rgba(220,38,38,0.45)]">
          <Ionicons name="mic-off-outline" size={20} color="#ffffff" />
        </Pressable>
      ) : (
        <Pressable onPress={onSend} accessibilityLabel="Enviar" disabled={sending} className="h-11 w-11 items-center justify-center rounded-full bg-brand-600 shadow-[0_0_20px_rgba(32,138,239,0.4)]">
          <Ionicons name={(sending ? 'reload-circle' : 'send-outline') as any} size={20} color="#ffffff" />
        </Pressable>
      )}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#64748b"
        returnKeyType="send"
        onSubmitEditing={onSend}
        editable={!listening && !sending}
        className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-100"
      />
    </View>
  );
}
