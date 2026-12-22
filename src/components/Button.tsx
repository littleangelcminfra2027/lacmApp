import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, gradients, radius, shadows, spacing, type ColorName } from '@/theme';

import { AppText } from './AppText';
import { GradientView } from './GradientView';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

const TEXT_COLOR: Record<ButtonVariant, ColorName> = {
  primary: 'textOnPrimary',
  accent: 'textOnAccent',
  secondary: 'primary',
  outline: 'primary',
  ghost: 'primary',
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  style,
  accessibilityHint,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const textColor = TEXT_COLOR[variant];
  const icon = Icon ? (
    <Icon size={18} color={colors[textColor]} strokeWidth={2.2} />
  ) : null;

  const content: ReactNode = loading ? (
    <ActivityIndicator color={colors[textColor]} />
  ) : (
    <View style={styles.row}>
      {iconPosition === 'left' && icon}
      <AppText variant="bodyStrong" color={textColor} numberOfLines={1}>
        {title}
      </AppText>
      {iconPosition === 'right' && icon}
    </View>
  );

  const sizeStyle = size === 'lg' ? styles.large : styles.medium;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        variant !== 'ghost' && variant !== 'outline' && shadows.card,
        isDisabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {variant === 'primary' || variant === 'accent' ? (
        <GradientView
          colors={variant === 'primary' ? gradients.primary : gradients.accent}
          direction="vertical"
          style={[styles.fill, sizeStyle]}
        >
          {content}
        </GradientView>
      ) : (
        <View style={[styles.fill, sizeStyle, variantStyles[variant]]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
  },
  fill: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  large: {
    minHeight: 52,
  },
  medium: {
    minHeight: 42,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});

const variantStyles = StyleSheet.create({
  secondary: {
    backgroundColor: colors.primarySoft,
  },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  ghost: {
    backgroundColor: colors.transparent,
  },
});
