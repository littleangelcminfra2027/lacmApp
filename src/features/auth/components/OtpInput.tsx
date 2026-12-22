import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length: number;
  hasError?: boolean;
  autoFocus?: boolean;
  accessibilityLabel: string;
}

/**
 * One box per digit on top of a single hidden TextInput. A single input keeps
 * paste and SMS auto-fill (iOS oneTimeCode, Android sms-otp) working.
 */
export function OtpInput({
  value,
  onChange,
  length,
  hasError = false,
  autoFocus = false,
  accessibilityLabel,
}: OtpInputProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(autoFocus);

  const handleChange = (text: string) =>
    onChange(text.replace(/\D/g, '').slice(0, length));

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      style={styles.row}
      accessible={false}
    >
      {Array.from({ length }, (_, index) => {
        const digit = value[index];
        const isActive = focused && index === Math.min(value.length, length - 1);
        return (
          <View
            key={index}
            style={[
              styles.box,
              digit ? styles.filled : null,
              isActive && styles.active,
              hasError && styles.error,
            ]}
          >
            <AppText variant="heading">{digit ?? ''}</AppText>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        caretHidden
        accessibilityLabel={accessibilityLabel}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  box: {
    flex: 1,
    aspectRatio: 0.85,
    maxWidth: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  filled: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryMuted,
  },
  active: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  error: {
    borderColor: colors.danger,
  },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0.01,
    color: colors.transparent,
  },
});
