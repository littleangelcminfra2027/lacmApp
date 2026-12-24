import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode, Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { colors, MAX_FONT_SCALE, radius, spacing, typography } from '@/theme';

import { AppText } from './AppText';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  /** Fixed text before the input, e.g. "+91". */
  prefix?: string;
  /** Content inside the field on the right, e.g. a "Change" link. */
  right?: ReactNode;
  ref?: Ref<TextInputInstance>;
}

export function TextField({
  label,
  error,
  icon: Icon,
  prefix,
  right,
  editable = true,
  style,
  ref,
  ...inputProps
}: TextFieldProps) {
  return (
    <View style={styles.container}>
      {label ? (
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          !editable && styles.readOnly,
          error ? styles.fieldError : null,
        ]}
      >
        {Icon ? <Icon size={18} color={colors.textMuted} /> : null}
        {prefix ? (
          <View style={styles.prefix}>
            <AppText variant="bodyStrong">{prefix}</AppText>
          </View>
        ) : null}
        <TextInput
          ref={ref}
          editable={editable}
          placeholderTextColor={colors.textMuted}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          accessibilityLabel={label}
          style={[styles.input, style]}
          {...inputProps}
        />
        {right}
      </View>
      {error ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  readOnly: {
    backgroundColor: colors.background,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  prefix: {
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  input: {
    flex: 1,
    ...typography.body,
    fontSize: 17,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
});
