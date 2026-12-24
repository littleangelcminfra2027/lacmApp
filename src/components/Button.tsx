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
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/hooks/usePressScale';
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
  /** Read out instead of the title when the title alone is unclear, e.g. on a list row. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const press = usePressScale();
  const textColor = TEXT_COLOR[variant];
  const icon = Icon ? (
    <Icon size={18} color={colors[textColor]} strokeWidth={2.2} />
  ) : null;

  const content: ReactNode = loading ? (
    <ActivityIndicator color={colors[textColor]} />
  ) : (
    <View style={styles.row}>
      {iconPosition === 'left' && icon}
      {/* Long translations shrink a little instead of being cut off. */}
      <AppText
        variant="bodyStrong"
        color={textColor}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={styles.title}
      >
        {title}
      </AppText>
      {iconPosition === 'right' && icon}
    </View>
  );

  const sizeStyle = size === 'lg' ? styles.large : styles.medium;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.base,
        variant !== 'ghost' && variant !== 'outline' && shadows.card,
        isDisabled && styles.disabled,
        style,
        press.animatedStyle,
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
    </AnimatedPressable>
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
    paddingHorizontal: spacing.md,
  },
  row: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.5,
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
