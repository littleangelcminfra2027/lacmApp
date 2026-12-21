/**
 * Brand palette for LACM Infra: forest green, charcoal and gold.
 * Screens should use the semantic names in `colors`, not the raw palette.
 */
const palette = {
  green950: '#0B3B21',
  green900: '#14532D',
  green700: '#1E7A43',
  green500: '#2E9B57',
  green100: '#D9EEDF',
  green50: '#EDF6EF',

  gold600: '#B8901F',
  gold500: '#D4A62A',
  gold200: '#F1DFA6',
  gold50: '#FBF4E0',

  charcoal900: '#1F2421',
  charcoal600: '#4A524D',
  charcoal400: '#7C847F',
  charcoal200: '#C9CEC9',
  charcoal100: '#E4E7E3',

  cream: '#F6F6F1',
  white: '#FFFFFF',

  red600: '#C62828',
  red50: '#FDECEC',
  amber600: '#A86B00',
  amber50: '#FFF5E0',
} as const;

export const colors = {
  primary: palette.green900,
  primaryDark: palette.green950,
  primaryLight: palette.green700,
  primarySoft: palette.green50,
  primaryMuted: palette.green100,

  accent: palette.gold500,
  accentDark: palette.gold600,
  accentSoft: palette.gold50,
  accentMuted: palette.gold200,

  background: palette.cream,
  surface: palette.white,
  border: palette.charcoal100,
  borderStrong: palette.charcoal200,

  textPrimary: palette.charcoal900,
  textSecondary: palette.charcoal600,
  textMuted: palette.charcoal400,
  textOnPrimary: palette.white,
  textOnAccent: palette.charcoal900,

  success: palette.green700,
  successSoft: palette.green50,
  danger: palette.red600,
  dangerSoft: palette.red50,
  warning: palette.amber600,
  warningSoft: palette.amber50,

  overlay: 'rgba(15, 20, 17, 0.45)',
  transparent: 'transparent',
} as const;

/** Gradient stops used for headers, the splash and primary buttons. */
export const gradients = {
  primary: [palette.green700, palette.green950],
  accent: ['#E2B840', palette.gold600],
} as const;

export type ColorName = keyof typeof colors;
