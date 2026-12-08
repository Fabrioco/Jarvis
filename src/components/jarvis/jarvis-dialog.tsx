import React from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useTheme } from '@/lib/theme';
import { SEMANTIC_HEX } from './theme';
import { MonoText } from './mono-text';

type DialogAction = {
  label: string;
  onPress?: () => void | Promise<void>;
  variant?: 'primary' | 'ghost' | 'danger';
};

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  tone?: 'default' | 'success' | 'danger';
  actions?: DialogAction[];
  onClose: () => void;
  input?: {
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
    secureTextEntry?: boolean;
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  };
};

export function JarvisDialog({
  visible,
  title,
  message,
  tone = 'default',
  actions = [],
  onClose,
  input,
}: Props) {
  const { mode } = useTheme();
  const hex = SEMANTIC_HEX[mode];

  const toneColor =
    tone === 'success' ? hex.success : tone === 'danger' ? hex.danger : hex.accent;
  const toneIcon =
    tone === 'success'
      ? 'checkmark-circle-outline'
      : tone === 'danger'
        ? 'alert-circle-outline'
        : 'information-circle-outline';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/55 px-6">
        <Pressable className="absolute inset-0" onPress={onClose} />
        <Animated.View
          entering={FadeInDown.duration(180).springify().damping(18).stiffness(180)}
          className="w-full max-w-[420px] rounded-2xl border border-border bg-surface p-4"
        >
          <View className="flex-row items-start gap-3">
            <View
              className="mt-0.5 h-9 w-9 items-center justify-center rounded-xl border"
              style={{ backgroundColor: toneColor + '14', borderColor: toneColor + '40' }}
            >
              <Ionicons name={toneIcon as any} size={18} color={toneColor} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-fg">{title}</Text>
              {message ? (
                <Text className="mt-1 text-[13px] leading-5 text-fg-muted">{message}</Text>
              ) : null}
            </View>
          </View>

          {input ? (
            <View className="mt-4">
              <TextInput
                value={input.value}
                onChangeText={input.onChangeText}
                placeholder={input.placeholder}
                placeholderTextColor={hex['fg-muted']}
                secureTextEntry={input.secureTextEntry}
                autoCapitalize={input.autoCapitalize ?? 'none'}
                autoCorrect={false}
                className="rounded-xl border border-border bg-bg/60 px-4 py-3 text-sm text-fg"
                style={{ fontFamily: undefined }}
              />
              <MonoText className="mt-2 text-[10px] text-fg-muted/70">
                Armazenado localmente neste dispositivo.
              </MonoText>
            </View>
          ) : null}

          <View className="mt-5 flex-row items-center justify-end gap-2">
            {actions.length === 0 ? (
              <Pressable
                onPress={onClose}
                className="rounded-xl border border-border bg-bg/40 px-4 py-2.5"
              >
                <Text className="text-[13px] font-medium text-fg">Fechar</Text>
              </Pressable>
            ) : (
              actions.map((action, index) => {
                const variant = action.variant ?? (index === actions.length - 1 ? 'primary' : 'ghost');
                const isPrimary = variant === 'primary';
                const isDanger = variant === 'danger';
                return (
                  <Pressable
                    key={`${action.label}-${index}`}
                    onPress={action.onPress}
                    className="rounded-xl border px-4 py-2.5"
                    style={{
                      backgroundColor: isPrimary
                        ? hex.primary
                        : isDanger
                          ? hex.danger + '14'
                          : 'transparent',
                      borderColor: isPrimary ? hex.primary : isDanger ? hex.danger + '40' : hex.border,
                    }}
                  >
                    <Text
                      className="text-[13px] font-medium"
                      style={{ color: isPrimary ? hex.bg : isDanger ? hex.danger : hex.fg }}
                    >
                      {action.label}
                    </Text>
                  </Pressable>
                );
              })
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
