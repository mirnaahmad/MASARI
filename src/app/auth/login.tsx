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

import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { AppText } from '@/components/ui/text';
import { useAuth } from '@/context/auth';
import { colors, fontFamily, radius, spacing } from '@/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});

  const submit = () => {
    const nextErrors: { phone?: string; password?: string } = {};
    const digits = phone.replace(/\D/g, '');

    if (digits.length < 9) nextErrors.phone = 'يرجى إدخال رقم هاتف صحيح.';
    if (password.length < 8) nextErrors.password = 'كلمة المرور يجب ألا تقل عن ٨ أحرف.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signIn(phone.trim());
    router.replace('/location');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Icon name="bus" size={30} color={colors.textPrimary} />
            </View>
            <AppText variant="h1" style={styles.centerText}>
              تسجيل الدخول
            </AppText>
            <AppText variant="bodySm" color={colors.textSecondary} style={styles.centerText}>
              أدخل رقم هاتفك وكلمة المرور للمتابعة إلى مساري.
            </AppText>
          </View>

          <View style={styles.form}>
            <TextField
              label="رقم الهاتف"
              value={phone}
              onChangeText={setPhone}
              placeholder="09XX XXX XXX"
              icon="person"
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              error={errors.phone}
              maxLength={18}
            />

            <TextField
              label="كلمة المرور"
              value={password}
              onChangeText={setPassword}
              placeholder="أدخل كلمة المرور"
              icon="lock"
              secure
              autoComplete="password"
              textContentType="password"
              error={errors.password}
            />

            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {}}
              style={styles.forgot}>
              <AppText variant="caption" color={colors.textSecondary} style={styles.boldText}>
                هل نسيت كلمة المرور؟
              </AppText>
            </Pressable>

            <Button title="تسجيل الدخول" onPress={submit} />
          </View>

          <View style={styles.footer}>
            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <AppText variant="caption" color={colors.textSecondary}>
                أو
              </AppText>
              <View style={styles.divider} />
            </View>

            <Button
              title="إنشاء حساب جديد"
              variant="secondary"
              onPress={() => router.push('/auth/signup')}
            />

            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.replace('/location')}
              style={styles.guest}>
              <AppText variant="caption" color={colors.textSecondary}>
                المتابعة كزائر
              </AppText>
            </Pressable>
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.xxl,
  },
  brand: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  centerText: {
    textAlign: 'center',
  },
  form: {
    gap: spacing.lg,
  },
  forgot: {
    alignSelf: 'flex-start',
  },
  boldText: {
    fontFamily: fontFamily.semibold,
  },
  footer: {
    gap: spacing.lg,
  },
  dividerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  divider: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
  },
  guest: {
    alignSelf: 'center',
  },
});
