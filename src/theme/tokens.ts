/**
 * Masary design tokens — generated from the admin handoff (tokens.json).
 * Figma is the source of truth; keep names aligned with it.
 */

export const palette = {
  navy900: '#0B1F38',
  lime500: '#87FF38',
  offwhite50: '#F5F6F4',
  grayblue500: '#7A8CA5',
  white: '#FFFFFF',
  red500: '#E5484D',
} as const;

export const colors = {
  // backgrounds
  bgPrimary: palette.offwhite50,
  bgSurface: palette.white,
  bgInverse: palette.navy900,
  bgAccent: palette.lime500,
  bgMuted: '#7A8CA529',
  bgOverlay: '#0B1F388C',
  bgOnInverseSubtle: '#F5F6F414',

  // text
  textPrimary: palette.navy900,
  textSecondary: palette.grayblue500,
  textOnInverse: palette.offwhite50,
  textOnInverseMuted: '#F5F6F4B2',
  textAccentOnInverse: palette.lime500,

  // icons
  iconAccent: palette.lime500,
  iconInverse: palette.offwhite50,

  // borders
  borderDefault: palette.grayblue500,
  borderSubtle: '#7A8CA54D',

  // status
  statusError: palette.red500,
  statusErrorSubtle: '#E5484D1F',
  statusSuccess: palette.lime500,
  statusSuccessSubtle: '#87FF3838',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const fontFamily = {
  regular: 'Cairo_400Regular',
  medium: 'Cairo_500Medium',
  semibold: 'Cairo_600SemiBold',
  bold: 'Cairo_700Bold',
} as const;

/** Soft elevation used on cards / sheets (see design). */
export const shadow = {
  shadowColor: palette.navy900,
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Bottom tab bar height, used as content inset on scrollable screens. */
export const bottomTabInset = 72;
