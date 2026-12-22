import { zodResolver } from '@hookform/resolvers/zod';
import { SendHorizontal } from 'lucide-react-native';
import { Controller, useForm, useFormState } from 'react-hook-form';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { usePressScale } from '@/hooks/usePressScale';
import { colors, MAX_FONT_SCALE, radius, spacing, typography } from '@/theme';

import { MESSAGE_MAX_LENGTH } from '../constants/chat';
import {
  EMPTY_MESSAGE,
  messageSchema,
  type MessageInput,
  type MessageValues,
} from '../schemas/messageSchema';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SEND_SIZE = 48;

export interface ChatComposerProps {
  /** Resolves once the message is sent; the box is only cleared then. */
  onSend: (body: string) => Promise<unknown>;
  sending: boolean;
}

/** The message box and send button at the bottom of a chat. */
export function ChatComposer({ onSend, sending }: ChatComposerProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const press = usePressScale();

  const { control, handleSubmit, reset } = useForm<MessageInput, unknown, MessageValues>({
    resolver: zodResolver(messageSchema),
    defaultValues: EMPTY_MESSAGE,
    mode: 'onChange',
  });
  const { isValid } = useFormState({ control });

  const canSend = isValid && !sending;

  const send = handleSubmit(({ body }) =>
    onSend(body).then(
      () => reset(EMPTY_MESSAGE),
      () => {
        // The screen shows the error; the text stays so it can be sent again.
      },
    ),
  );

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + spacing.sm }]}>
      <Controller
        control={control}
        name="body"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextInput
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('chat.placeholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('chat.placeholder')}
            multiline
            maxLength={MESSAGE_MAX_LENGTH}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            style={styles.input}
          />
        )}
      />
      <AnimatedPressable
        onPress={() => send()}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel={t('chat.send')}
        accessibilityState={{ disabled: !canSend }}
        style={[styles.send, !canSend && styles.sendDisabled, press.animatedStyle]}
      >
        <SendHorizontal size={22} color={colors.textOnAccent} />
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: SEND_SIZE,
    maxHeight: 120,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.textPrimary,
  },
  send: {
    width: SEND_SIZE,
    height: SEND_SIZE,
    borderRadius: SEND_SIZE / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.5,
  },
});
