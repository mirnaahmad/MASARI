import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useWallet } from '@/context/wallet';
import { formatDateTime } from '@/data/format';
import {
  CURRENCY,
  formatMoney,
  formatNumber,
  getRoute,
  getStop,
  trips,
} from '@/data/mock';
import { bottomTabInset, colors, fontFamily, radius, shadow, spacing } from '@/theme';

export default function TicketsTab() {
  const { balance, transactions } = useWallet();
  const lastTopUp = transactions.find((txn) => txn.kind === 'topup');

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <AppText variant="h1" style={styles.title}>
          التذاكر
        </AppText>

        <View style={styles.walletCard}>
          <View style={styles.walletTop}>
            <View style={styles.flex}>
              <AppText variant="caption" color={colors.textOnInverseMuted}>
                رصيد المحفظة
              </AppText>
              <AppText variant="display" color={colors.textOnInverse}>
                {formatMoney(balance)}
              </AppText>
            </View>
            <View style={styles.walletIcon}>
              <Icon name="wallet" size={22} color={colors.textPrimary} />
            </View>
          </View>

          <View style={styles.walletMeta}>
            <AppText variant="caption" color={colors.textOnInverseMuted}>
              آخر شحن: {formatMoney(lastTopUp?.amount ?? 0)}
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/wallet')}
              style={styles.topupChip}>
              <Icon name="plus" size={14} color={colors.textPrimary} />
              <AppText variant="caption" style={styles.boldText}>
                شحن الرصيد
              </AppText>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <AppText variant="h2">سجل الرحلات</AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {trips.length} رحلات
          </AppText>
        </View>

        <View style={styles.list}>
          {trips.map((trip) => {
            const route = getRoute(trip.routeId);
            const from = getStop(trip.fromStopId);
            const to = getStop(trip.toStopId);

            return (
              <View key={trip.id} style={styles.tripCard}>
                <View style={styles.tripIcon}>
                  <Icon name="bus" size={20} color={colors.textPrimary} />
                </View>

                <View style={styles.flex}>
                  <AppText variant="bodySm">
                    الخط {route?.number} — {(to ?? from)?.area}
                  </AppText>
                  <AppText variant="caption">
                    {formatDateTime(trip.startedAt)} · {from?.name} ← {to?.name}
                  </AppText>
                </View>

                <View style={styles.amount}>
                  <AppText variant="caption" style={styles.boldText}>
                    {formatMoney(trip.fare)}
                  </AppText>
                  <View style={styles.statusDot} />
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <AppText variant="h2">آخر العمليات</AppText>
          <Pressable accessibilityRole="button" onPress={() => router.push('/wallet')}>
            <AppText variant="caption" color={colors.textSecondary}>
              عرض الكل
            </AppText>
          </Pressable>
        </View>

        <View style={styles.list}>
          {transactions.slice(0, 4).map((txn) => {
            const positive = txn.amount > 0;
            return (
              <View key={txn.id} style={styles.txnRow}>
                <View style={[styles.txnIcon, positive ? styles.txnIconUp : styles.txnIconDown]}>
                  <Icon name={positive ? 'plus' : 'ticket'} size={16} color={colors.textPrimary} />
                </View>
                <AppText variant="bodySm" style={styles.flex}>
                  {txn.title}
                </AppText>
                <AppText
                  variant="caption"
                  style={styles.boldText}
                  color={positive ? colors.textPrimary : colors.textSecondary}>
                  {`\u2066${positive ? '+' : '−'}${formatNumber(Math.abs(txn.amount))}\u2069 ${CURRENCY}`}
                </AppText>
              </View>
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
    gap: spacing.md,
  },
  title: {
    paddingTop: spacing.sm,
  },
  walletCard: {
    backgroundColor: colors.bgInverse,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadow,
    shadowOpacity: 0.14,
  },
  walletTop: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  walletIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletMeta: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topupChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  tripCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.04,
  },
  tripIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.statusSuccess,
  },
  txnRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  txnIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txnIconUp: {
    backgroundColor: colors.statusSuccessSubtle,
  },
  txnIconDown: {
    backgroundColor: colors.bgMuted,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  flex: {
    flex: 1,
  },
});
