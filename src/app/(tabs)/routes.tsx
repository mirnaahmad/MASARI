import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { formatMoney, routes } from '@/data/mock';
import { bottomTabInset, colors, fontFamily, radius, shadow, spacing } from '@/theme';

export default function RoutesTab() {
  const router = useRouter();

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="h1">الحافلات</AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {routes.length} خطوط متاحة
          </AppText>
        </View>

        <View style={styles.list}>
          {routes.map((route) => (
            <Pressable
              key={route.id}
              accessibilityRole="button"
              onPress={() => router.push(`/route/${route.id}`)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
              <View style={styles.numberBadge}>
                <AppText variant="h2" color={colors.textAccentOnInverse}>
                  {route.number}
                </AppText>
              </View>

              <View style={styles.flex}>
                <AppText variant="bodyLg">{route.name}</AppText>
                <AppText variant="caption">
                  {route.stopIds.length} محطات · {route.durationMin} دقيقة ·{' '}
                  {formatMoney(route.fare)}
                </AppText>
              </View>

              <Icon name="chevron" size={18} color={colors.textSecondary} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: bottomTabInset + spacing.xl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.05,
  },
  numberBadge: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.bgInverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  flex: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
