import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/theme';

export default function SplashRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const timer = setTimeout(() => router.replace('/onboarding'), 1600);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <View style={styles.center}>
        <View style={styles.logo}>
          <Icon name="bus" size={40} color={colors.textPrimary} />
        </View>

        <AppText variant="display" color={colors.textOnInverse} style={styles.wordmark}>
          MASARY
        </AppText>
        <AppText variant="h2" color={colors.textAccentOnInverse} style={styles.arabicName}>
          مساري
        </AppText>
        <AppText variant="bodySm" color={colors.textOnInverseMuted} style={styles.tagline}>
          منصة تنقل ذكية
        </AppText>
      </View>

      <AppText
        variant="caption"
        color={colors.textOnInverseMuted}
        style={[styles.version, { marginBottom: insets.bottom + spacing.lg }]}>
        v 0.1
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgInverse,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xxxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  logo: {
    width: 104,
    height: 104,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  wordmark: {
    textAlign: 'center',
    letterSpacing: 1,
  },
  arabicName: {
    textAlign: 'center',
  },
  tagline: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  version: {
    textAlign: 'center',
  },
});
