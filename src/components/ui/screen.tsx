import { StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

type ScreenProps = ViewProps & {
  /** Safe-area edges to respect. Defaults to top only (tab bar handles the bottom). */
  edges?: Edge[];
  /** Horizontal page padding (default on). */
  padded?: boolean;
};

export function Screen({ edges = ['top'], padded = false, style, children, ...rest }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={[styles.safe, style]} {...rest}>
      <View style={[padded && styles.padded, styles.flex]}>{children}</View>
    </SafeAreaView>
  );
}

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  flex: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.lg,
  },
});
