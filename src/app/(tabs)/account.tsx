import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useAuth } from '@/context/auth';
import { useWallet } from '@/context/wallet';
import { currentUser, formatMoney } from '@/data/mock';
import { bottomTabInset, colors, radius, shadow, spacing } from '@/theme';

type Row = {
  label: string;
  icon: IconName;
  href?: '/wallet' | '/complaints' | '/notifications' | '/day-pass';
};

const rows: Row[] = [
  { label: 'المحفظة والرصيد', icon: 'wallet', href: '/wallet' },
  { label: 'الشكاوى', icon: 'message', href: '/complaints' },
  { label: 'الإشعارات', icon: 'bell', href: '/notifications' },
  { label: 'التذكرة اليومية', icon: 'ticket', href: '/day-pass' },
];

export default function AccountTab() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { balance } = useWallet();

  const name = user?.name ?? currentUser.name;
  const phone = user?.phone ?? currentUser.phone;

  const logout = () => {
    signOut();
    router.replace('/auth/login');
  };

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <AppText variant="h1" style={styles.title}>
          حسابي
        </AppText>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <AppText variant="display" color={colors.textPrimary}>
              {name.slice(0, 1)}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="h2">{name}</AppText>
            <AppText variant="caption" style={styles.phone}>
              {phone}
            </AppText>
          </View>
          <View style={styles.balancePill}>
            <AppText variant="caption" color={colors.textOnInverseMuted}>
              الرصيد
            </AppText>
            <AppText variant="bodySm" color={colors.textAccentOnInverse}>
              {formatMoney(balance)}
            </AppText>
          </View>
        </View>

        <View style={styles.list}>
          {rows.map((row) => (
            <Pressable
              key={row.label}
              disabled={!row.href}
              onPress={row.href ? () => router.push(row.href!) : undefined}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <View style={styles.rowIcon}>
                <Icon name={row.icon} size={20} color={colors.textPrimary} />
              </View>
              <AppText variant="bodySm" style={styles.flex}>
                {row.label}
              </AppText>
              {row.href ? (
                <Icon name="chevron" size={18} color={colors.textSecondary} />
              ) : (
                <AppText variant="caption" color={colors.textSecondary}>
                  قريباً
                </AppText>
              )}
            </Pressable>
          ))}
        </View>

        <Button
          title="تسجيل الخروج"
          variant="secondary"
          icon="logout"
          onPress={logout}
        />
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
  title: {
    paddingTop: spacing.sm,
  },
  profile: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadow,
    shadowOpacity: 0.05,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone: {
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  balancePill: {
    backgroundColor: colors.bgInverse,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
