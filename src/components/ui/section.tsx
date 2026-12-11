import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme';

import { AppText } from './text';

type SectionHeaderProps = {
  title: string;
  action?: string;
  onAction?: () => void;
};

export function SectionHeader({ title, action, onAction }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <AppText variant="h2">{title}</AppText>
      {action ? (
        <Pressable hitSlop={10} onPress={onAction} accessibilityRole="button">
          <AppText variant="caption" color={colors.textPrimary}>
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

type CardProps = {
  children: React.ReactNode;
  onPress?: () => void;
  style?: React.ComponentProps<typeof View>['style'];
};

export function Card({ children, onPress, style }: CardProps) {
  const content = <View style={[styles.card, style]}>{children}</View>;
  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  pressed: {
    opacity: 0.85,
  },
});
