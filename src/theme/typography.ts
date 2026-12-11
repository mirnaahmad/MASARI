import type { TextStyle } from 'react-native';

import { colors, fontFamily } from './tokens';

/**
 * Text styles from tokens.json (Cairo Play). Line heights are the
 * CSS ratios converted to absolute values.
 */
export const typography = {
  display: {
    fontFamily: fontFamily.bold,
    fontSize: 32,
    lineHeight: 42,
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: 24,
    lineHeight: 32,
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  h2: {
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bodyLg: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bodySm: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  labelBtn: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 19,
    color: colors.textPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  caption: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
} satisfies Record<string, TextStyle>;

export type TypographyName = keyof typeof typography;
