import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/theme';

export default function OnboardingRoute() {
  const router = useRouter();

  return (
    <Screen edges={['top', 'bottom']} padded>
      <View style={styles.body}>
        <View style={styles.iconCircle}>
          <Icon name="pin" size={40} color={colors.textPrimary} />
        </View>

        <AppText variant="display" style={styles.title}>
          تبدأ رحلتك من هنا
        </AppText>
        <AppText variant="bodyLg" color={colors.textSecondary} style={styles.subtitle}>
          اكتشف خطوط النقل، واعرف مواعيد الحافلات، وادفع بتذكرة رقمية بكل سهولة.
        </AppText>

        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>

      <Button title="التالي" onPress={() => router.push('/auth/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  dots: {
    flexDirection: 'row-reverse',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.borderSubtle,
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.bgInverse,
  },
});
