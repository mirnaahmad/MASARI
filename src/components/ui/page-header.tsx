import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './text';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  /** Called instead of `router.back()` when provided. */
  onBack?: () => void;
  /** Optional element rendered on the far side of the header. */
  action?: ReactNode;
};

/** RTL page header: back button on the right, title next to it. */
export function PageHeader({ title, subtitle, onBack, action }: PageHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="رجوع"
        hitSlop={10}
        onPress={onBack ?? (() => router.back())}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <Icon name="chevron" size={22} color={colors.textPrimary} style={styles.backIcon} />
      </Pressable>

      <View style={styles.titles}>
        <AppText variant="h1">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color={colors.textSecondary}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    transform: [{ scaleX: -1 }],
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  action: {
    alignItems: 'flex-start',
  },
  pressed: {
    opacity: 0.8,
  },
});
