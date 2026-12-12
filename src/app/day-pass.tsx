import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FakeQr } from '@/components/fake-qr';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useWallet } from '@/context/wallet';
import { formatDateLong, formatTime } from '@/data/format';
import { DAY_PASS_PRICE, formatMoney } from '@/data/mock';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const benefits = [
  'ركوب غير محدود على جميع خطوط المدينة',
  'صالحة حتى الساعة 23:59 من يوم الشراء',
  'تُعرض تلقائياً عند مسح الكود لدى السائق',
];

export default function DayPassScreen() {
  const router = useRouter();
  const { balance, dayPassExpiresAt, buyDayPass } = useWallet();
  const [error, setError] = useState<string>();

  const active = Boolean(dayPassExpiresAt);
  const insufficient = balance < DAY_PASS_PRICE;

  const purchase = () => {
    if (insufficient) {
      setError('الرصيد غير كافٍ لشراء التذكرة. يرجى شحن المحفظة أولاً.');
      return;
    }

    setError(undefined);
    if (!buyDayPass(DAY_PASS_PRICE)) {
      setError('تعذر إتمام عملية الشراء. يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <PageHeader title="التذكرة اليومية" subtitle="تنقّل بحرية طوال اليوم" />

        {active && dayPassExpiresAt ? (
          <View style={styles.activeCard}>
            <View style={styles.activeHead}>
              <View style={styles.activeIcon}>
                <Icon name="ticket" size={20} color={colors.textPrimary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="h2">التذكرة فعّالة</AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  صالحة حتى {formatTime(dayPassExpiresAt)} · {formatDateLong(dayPassExpiresAt)}
                </AppText>
              </View>
              <View style={styles.activePill}>
                <AppText variant="caption" style={styles.boldText}>
                  فعّالة
                </AppText>
              </View>
            </View>

            <View style={styles.qrWrap}>
              <FakeQr seed={11} size={180} />
            </View>

            <AppText variant="caption" color={colors.textSecondary} align="center">
              امسح الكود عند السائق للاستفادة من التذكرة.
            </AppText>
          </View>
        ) : (
          <>
            <View style={styles.hero}>
              <View style={styles.heroTop}>
                <View style={styles.heroIcon}>
                  <Icon name="ticket" size={24} color={colors.textPrimary} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="caption" color={colors.textSecondary}>
                    سعر التذكرة
                  </AppText>
                  <AppText variant="display" style={styles.price}>
                    {formatMoney(DAY_PASS_PRICE)}
                  </AppText>
                </View>
              </View>

              <View style={styles.benefits}>
                {benefits.map((benefit) => (
                  <View key={benefit} style={styles.benefitRow}>
                    <View style={styles.checkIcon}>
                      <Icon name="check" size={13} color={colors.textPrimary} />
                    </View>
                    <AppText variant="bodySm" style={styles.flex}>
                      {benefit}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/wallet')}
              style={({ pressed }) => [styles.balanceRow, pressed && styles.pressed]}>
              <View style={styles.balanceIcon}>
                <Icon name="wallet" size={18} color={colors.textPrimary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="caption" color={colors.textSecondary}>
                  رصيد المحفظة
                </AppText>
                <AppText variant="bodySm" style={styles.boldText}>
                  {formatMoney(balance)}
                </AppText>
              </View>
              <Icon name="chevron" size={18} color={colors.textSecondary} />
            </Pressable>

            {error ? (
              <View style={styles.errorBox}>
                <Icon name="alert" size={16} color={colors.statusError} />
                <AppText variant="caption" color={colors.statusError} style={styles.flex}>
                  {error}
                </AppText>
              </View>
            ) : null}

            {insufficient ? (
              <>
                <View style={styles.hint}>
                  <Icon name="alert" size={16} color={colors.textSecondary} />
                  <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
                    تحتاج إلى {formatMoney(DAY_PASS_PRICE - balance)} إضافية لشراء التذكرة.
                  </AppText>
                </View>
                <Button
                  title="شحن الرصيد"
                  variant="accent"
                  icon="plus"
                  onPress={() => router.push('/wallet')}
                />
              </>
            ) : (
              <Button
                title={`شراء التذكرة — ${formatMoney(DAY_PASS_PRICE)}`}
                variant="accent"
                onPress={purchase}
              />
            )}
          </>
        )}

        <View style={styles.noteCard}>
          <Icon name="clock" size={18} color={colors.textPrimary} />
          <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
            تُحتسب التذكرة اليومية مرة واحدة، ولا تُسترجع بعد تفعيلها.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  hero: {
    backgroundColor: colors.bgAccent,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadow,
    shadowOpacity: 0.08,
  },
  heroTop: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  price: {
    fontSize: 28,
    lineHeight: 36,
  },
  benefits: {
    gap: spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkIcon: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.05,
  },
  balanceIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.statusErrorSubtle,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  hint: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  activeCard: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadow,
    shadowOpacity: 0.08,
  },
  activeHead: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  activeIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.statusSuccessSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
  qrWrap: {
    alignItems: 'center',
  },
  noteCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgMuted,
    borderRadius: radius.md,
    padding: spacing.md,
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
