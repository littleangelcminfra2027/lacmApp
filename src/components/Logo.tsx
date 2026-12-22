import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import logoSource from '@/assets/images/logo.jpg';
import { radius, shadows, spacing } from '@/theme';

/** Width / height of the logo artwork. */
const LOGO_ASPECT_RATIO = 900 / 596;

const WIDTHS = {
  sm: 44,
  md: 140,
  lg: 200,
} as const;

export interface LogoProps {
  size?: keyof typeof WIDTHS;
  /** Put the logo on a white rounded card, for use on green backgrounds. */
  framed?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** The LACM Infra Construction company logo. */
export function Logo({ size = 'md', framed = false, style }: LogoProps) {
  const width = WIDTHS[size];
  const image = (
    <Image
      source={logoSource}
      style={{ width, height: width / LOGO_ASPECT_RATIO }}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="LACM Infra Construction logo"
    />
  );

  if (!framed) {
    return <View style={style}>{image}</View>;
  }

  return (
    <View style={[styles.frame, size === 'sm' ? styles.frameSmall : null, style]}>
      {image}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.raised,
  },
  frameSmall: {
    borderRadius: radius.sm,
    padding: spacing.xxs,
  },
});
