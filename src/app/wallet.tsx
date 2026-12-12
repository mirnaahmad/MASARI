import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { useWallet } from '@/context/wallet';
import { formatDateTime } from '@/data/format';
import { CURRENCY, DAY_PASS_PRICE, formatMoney, formatNumber } from '@/data/mock';
import type { WalletTransactionKind } from '@/data/types';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const QUICK_AMOUNTS = [5000, 10000, 25000, 50000];

const kindIcons: Record<WalletTransactionKind, IconName> = {
  topup: 'plus',
  trip: 'bus',
  transfer: 'wallet',
  daypass: 'ticket',
  refund: 'refresh',
};

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function signedAmount(value: number): string {
  const sign = value > 0 ? '+' : '−';
  return `\u2066${sign}${formatNumber(Math.abs(value))}\u2069 ${CURRENCY}`;
}

export default function WalletScreen() {
  const router = useRouter();
  const { balance, transactions, topUp, transfer, dayPassExpiresAt } = useWallet();

  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [amountError, setAmountError] = useState<string>();
  const [phoneError, setPhoneError] = useState<string>();
  const [transferError, setTransferError] = useState<string>();
  const [notice, setNotice] = useState<string | null>(null);

  const submitTopUp = () => {
    setNotice(null);
    const value = Number(amount);

    if (!value || value < 1000) {
      setAmountError('يرجى إدخال مبلغ صحيح لا يقل عن 1,000 ل.س.');
      return;
    }

    setAmountError(undefined);
    setAmount('');
    topUp(value);
    setNotice(`تم شحن ${formatMoney(value)} إلى محفظتك بنجاح.`);
  };

  const submitTransfer = () => {
    setNotice(null);
    const value = Number(transferAmount);
    const cleanPhone = digitsOnly(phone);
    let valid = true;

    if (cleanPhone.length < 9) {
      setPhoneError('يرجى إدخال رقم هاتف صحيح.');
      valid = false;
    } else {
      setPhoneError(undefined);
    }

    if (!value) {
      setTransferError('يرجى إدخال مبلغ التحويل.');
      valid = false;
    } else if (value > balance) {
      setTransferError('الرصيد غير كافٍ لإتمام التحويل.');
      valid = false;
    } else {
      setTransferError(undefined);
    }

    if (!valid) return;

    if (transfer(value, cleanPhone)) {
      setTransferAmount('');
      setNotice(`تم تحويل ${formatMoney(value)} إلى الرقم ${cleanPhone}.`);
    }
  };

  return (
    <Screen edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <PageHeader title="المحفظة" subtitle="إدارة رصيدك وعملياتك المالية" />

          <View style={styles.hero}>
            <View style={styles.heroHead}>
              <View style={styles.heroIcon}>
                <Icon name="wallet" size={22} color={colors.textPrimary} />
              </View>
              <AppText variant="caption" color={colors.textOnInverseMuted}>
                الرصيد المتاح
              </AppText>
            </View>

            <AppText variant="display" color={colors.textOnInverse} style={styles.balance}>
              {formatMoney(balance)}
            </AppText>

            <View style={styles.heroFoot}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/day-pass')}
                style={({ pressed }) => [styles.heroChip, pressed && styles.pressed]}>
                <Icon name="ticket" size={14} color={colors.textPrimary} />
                <AppText variant="caption" style={styles.boldText}>
                  {dayPassExpiresAt ? 'التذكرة اليومية فعّالة' : 'التذكرة اليومية'}
                </AppText>
              </Pressable>
              <AppText variant="caption" color={colors.textOnInverseMuted}>
                {transactions.length} عمليات مسجلة
              </AppText>
            </View>
          </View>

          {notice ? (
            <View style={styles.notice}>
              <Icon name="check" size={16} color={colors.textPrimary} />
              <AppText variant="bodySm" style={styles.flex}>
                {notice}
              </AppText>
            </View>
          ) : null}

          <View style={styles.card}>
            <AppText variant="h2">شحن الرصيد</AppText>

            <View style={styles.quickRow}>
              {QUICK_AMOUNTS.map((value) => {
                const selected = Number(amount) === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    onPress={() => {
                      setAmount(String(value));
                      setAmountError(undefined);
                    }}
                    style={({ pressed }) => [
                      styles.quickChip,
                      selected && styles.quickChipSelected,
                      pressed && styles.pressed,
                    ]}>
                    <AppText
                      variant="caption"
                      color={selected ? colors.textPrimary : colors.textSecondary}
                      style={styles.boldText}>
                      {formatNumber(value)}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <TextField
              label="المبلغ (ل.س)"
              value={amount}
              onChangeText={(value) => {
                setAmount(digitsOnly(value));
                setAmountError(undefined);
              }}
              placeholder="أدخل المبلغ المراد شحنه"
              icon="plus"
              keyboardType="number-pad"
              maxLength={7}
              error={amountError}
            />

            <Button title="شحن الرصيد" variant="accent" icon="plus" onPress={submitTopUp} />
          </View>

          <View style={styles.card}>
            <AppText variant="h2">تحويل رصيد</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              حوّل مبلغاً من رصيدك إلى راكب آخر عبر رقم هاتفه.
            </AppText>

            <TextField
              label="رقم هاتف المستلم"
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setPhoneError(undefined);
              }}
              placeholder="09XX XXX XXX"
              icon="person"
              keyboardType="phone-pad"
              maxLength={18}
              error={phoneError}
            />

            <TextField
              label="المبلغ (ل.س)"
              value={transferAmount}
              onChangeText={(value) => {
                setTransferAmount(digitsOnly(value));
                setTransferError(undefined);
              }}
              placeholder="أدخل مبلغ التحويل"
              icon="wallet"
              keyboardType="number-pad"
              maxLength={7}
              error={transferError}
            />

            <Button title="تحويل" variant="secondary" onPress={submitTransfer} />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/day-pass')}
            style={({ pressed }) => [styles.dayPass, pressed && styles.pressed]}>
            <View style={styles.dayPassIcon}>
              <Icon name="ticket" size={20} color={colors.textPrimary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodySm">التذكرة اليومية</AppText>
              <AppText variant="caption">
                {dayPassExpiresAt
                  ? 'تذكرة فعّالة حتى نهاية اليوم'
                  : `رحلات غير محدودة مقابل ${formatMoney(DAY_PASS_PRICE)}`}
              </AppText>
            </View>
            <Icon name="chevron" size={18} color={colors.textSecondary} />
          </Pressable>

          <View style={styles.listHeader}>
            <AppText variant="h2">سجل العمليات</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {transactions.length} عمليات
            </AppText>
          </View>

          <View style={styles.list}>
            {transactions.map((txn) => {
              const positive = txn.amount > 0;
              return (
                <View key={txn.id} style={styles.txnRow}>
                  <View
                    style={[styles.txnIcon, positive ? styles.txnIconUp : styles.txnIconDown]}>
                    <Icon
                      name={kindIcons[txn.kind]}
                      size={16}
                      color={colors.textPrimary}
                    />
                  </View>

                  <View style={styles.flex}>
                    <AppText variant="bodySm">{txn.title}</AppText>
                    <AppText variant="caption">{formatDateTime(txn.createdAt)}</AppText>
                  </View>

                  <AppText
                    variant="bodySm"
                    align="left"
                    style={styles.boldText}
                    color={positive ? colors.textPrimary : colors.textSecondary}>
                    {signedAmount(txn.amount)}
                  </AppText>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  hero: {
    backgroundColor: colors.bgInverse,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow,
    shadowOpacity: 0.14,
  },
  heroHead: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balance: {
    fontSize: 34,
    lineHeight: 44,
  },
  heroFoot: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  notice: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.statusSuccessSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow,
    shadowOpacity: 0.05,
  },
  quickRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgPrimary,
  },
  quickChipSelected: {
    backgroundColor: colors.bgAccent,
    borderColor: colors.textPrimary,
  },
  dayPass: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.05,
  },
  dayPassIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.statusSuccessSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  list: {
    gap: spacing.sm,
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
    width: 34,
    height: 34,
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
  pressed: {
    opacity: 0.85,
  },
});
