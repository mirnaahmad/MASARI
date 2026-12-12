import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section';
import { AppText } from '@/components/ui/text';
import { useAuth } from '@/context/auth';
import { useWallet } from '@/context/wallet';
import { currentUser, distanceKm, formatMoney, HOMS_CENTER, stops } from '@/data/mock';
import { useUserLocation } from '@/hooks/use-user-location';
import {
  bottomTabInset,
  colors,
  fontFamily,
  radius,
  shadow,
  spacing,
} from '@/theme';

const quickLinks: { label: string; icon: IconName }[] = [
  { label: 'المنزل', icon: 'home' },
  { label: 'العمل', icon: 'work' },
  { label: 'الجامعة', icon: 'school' },
  { label: 'المزيد', icon: 'plus' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { balance } = useWallet();
  const { coords } = useUserLocation();

  const position = coords ?? HOMS_CENTER;

  const nearestStops = useMemo(
    () =>
      [...stops]
        .sort((a, b) => distanceKm(position, a.location) - distanceKm(position, b.location))
        .slice(0, 3),
    [position],
  );

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <AppText variant="caption" color={colors.textSecondary}>
              مرحباً
            </AppText>
            <AppText variant="h1">{user?.name ?? currentUser.name}</AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`المحفظة، الرصيد ${formatMoney(balance)}`}
            onPress={() => router.push('/wallet')}
            style={({ pressed }) => [styles.walletChip, pressed && styles.pressed]}>
            <Icon name="wallet" size={18} color={colors.textPrimary} />
            <AppText variant="bodySm" style={styles.boldText}>
              {formatMoney(balance)}
            </AppText>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="search"
          onPress={() => router.push('/search')}
          style={({ pressed }) => [styles.search, pressed && styles.pressed]}>
          <Icon name="search" size={20} color={colors.textSecondary} />
          <AppText variant="bodyLg" color={colors.textSecondary} style={styles.flex}>
            إلى أين تريد الذهاب اليوم؟
          </AppText>
        </Pressable>

        <SectionHeader title="وصول سريع" />

        <View style={styles.quickRow}>
          {quickLinks.map((item) => (
            <Pressable
              key={item.label}
              accessibilityRole="button"
              onPress={() => router.push('/search')}
              style={({ pressed }) => [styles.quickItem, pressed && styles.pressed]}>
              <View style={styles.quickCircle}>
                <Icon name={item.icon} size={22} color={colors.textPrimary} />
              </View>
              <AppText variant="caption" color={colors.textSecondary}>
                {item.label}
              </AppText>
            </Pressable>
          ))}
        </View>

        <SectionHeader
          title="أقرب المحطات"
          action="عرض الكل"
          onAction={() => router.push('/routes')}
        />

        <View style={styles.stopsList}>
          {nearestStops.map((stop) => {
            const meters = Math.round(distanceKm(position, stop.location) * 1000);
            return (
              <Pressable
                key={stop.id}
                accessibilityRole="button"
                onPress={() => router.push(`/route/${stop.routeIds[0]}`)}
                style={({ pressed }) => [styles.stopCard, pressed && styles.pressed]}>
                <View style={styles.stopIcon}>
                  <Icon name="pin" size={20} color={colors.textPrimary} />
                </View>

                <View style={styles.stopTexts}>
                  <AppText variant="bodyLg">{stop.name}</AppText>
                  <AppText variant="caption">
                    {meters} م · {stop.area}
                  </AppText>
                </View>

                <View style={styles.etaBadge}>
                  <AppText variant="caption" style={styles.boldText}>
                    {stop.etaMin} د
                  </AppText>
                </View>

                <Icon name="chevron" size={18} color={colors.textSecondary} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: bottomTabInset + spacing.xl,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  walletChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    ...shadow,
    shadowOpacity: 0.05,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  search: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    height: 54,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    ...shadow,
    shadowOpacity: 0.05,
  },
  flex: {
    flex: 1,
  },
  quickRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  quickItem: {
    alignItems: 'center',
    gap: spacing.xs,
    width: 72,
  },
  quickCircle: {
    width: 58,
    height: 58,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopsList: {
    gap: spacing.sm,
  },
  stopCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.05,
  },
  stopIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.statusSuccessSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopTexts: {
    flex: 1,
    gap: 2,
  },
  etaBadge: {
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
  pressed: {
    opacity: 0.85,
  },
});
