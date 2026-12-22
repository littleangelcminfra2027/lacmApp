import type { TextStyle } from 'react-native';

/**
 * Text styles. We use the system font so every Indian script renders with the
 * phone's own Noto fonts. Line heights are generous because scripts such as
 * Devanagari and Tamil have tall marks above and below the line.
 */
export const typography = {
  display: { fontSize: 28, lineHeight: 36, fontWeight: '800' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '800' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  subheading: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  tiny: { fontSize: 11, lineHeight: 15, fontWeight: '600' },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
