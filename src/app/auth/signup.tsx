import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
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
import { colors, radius, spacing } from '@/theme';

type FormErrors = {
  name?: string;
  phone?: string;
  password?: string;
  confirm?: string;
  terms?: string;
};

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const rules = useMemo(
    () => [
      { label: '٨ أحرف على الأقل', ok: password.length >= 8 },
      {
        label: 'حرف كبير وحرف صغير باللاتينية',
        ok: /[A-Z]/.test(password) && /[a-z]/.test(password),
      },
      { label: 'رقم واحد على الأقل', ok: /[0-9]/.test(password) },
    ],
    [password],
  );
  const passwordValid = rules.every((rule) => rule.ok);

  const submit = () => {
    const nextErrors: FormErrors = {};
    const digits = phone.replace(/\D/g, '');

    if (name.trim().length < 3) nextErrors.name = 'يرجى إدخال الاسم الكامل.';
    if (digits.length < 9) nextErrors.phone = 'يرجى إدخال رقم هاتف صحيح.';
    if (!passwordValid) nextErrors.password = 'يرجى استيفاء جميع شروط كلمة المرور.';
    if (confirm !== password) nextErrors.confirm = 'كلمتا المرور غير متطابقتين.';
    if (!terms) nextErrors.terms = 'يجب الموافقة على الشروط للاستمرار.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signUp(name, phone.trim());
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
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="رجوع"
              hitSlop={12}
              onPress={() => router.back()}
              style={styles.backButton}>
              <Icon name="chevron" size={22} color={colors.textPrimary} style={styles.backIcon} />
            </Pressable>
            <AppText variant="h1">إنشاء حساب</AppText>
          </View>

          <AppText variant="bodySm" color={colors.textSecondary}>
            أنشئ حسابك في مساري للاستفادة من تتبع الحافلات والدفع الإلكتروني.
          </AppText>

          <View style={styles.form}>
            <TextField
              label="الاسم الكامل"
              value={name}
              onChangeText={setName}
              placeholder="أدخل اسمك الكامل"
              icon="person"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              error={errors.name}
            />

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
              placeholder="٨ أحرف على الأقل"
              icon="lock"
              secure
              autoComplete="new-password"
              textContentType="newPassword"
              error={errors.password}
            />

            <View style={styles.rules}>
              {rules.map((rule) => (
                <View key={rule.label} style={styles.ruleRow}>
                  <Icon
                    name={rule.ok ? 'check' : 'close'}
                    size={14}
                    color={rule.ok ? colors.textPrimary : colors.textSecondary}
                  />
                  <AppText
                    variant="caption"
                    color={rule.ok ? colors.textPrimary : colors.textSecondary}>
                    {rule.label}
                  </AppText>
                </View>
              ))}
            </View>

            <TextField
              label="تأكيد كلمة المرور"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="أعد إدخال كلمة المرور"
              icon="lock"
              secure
              autoComplete="new-password"
              textContentType="newPassword"
              error={errors.confirm}
            />

            <View style={styles.termsBlock}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: terms }}
                onPress={() => setTerms((current) => !current)}
                style={styles.termsRow}>
                <View style={[styles.checkbox, terms && styles.checkboxChecked]}>
                  {terms ? <Icon name="check" size={14} color={colors.textPrimary} /> : null}
                </View>
                <AppText variant="caption" color={colors.textSecondary} style={styles.termsText}>
                  أوافق على شروط الاستخدام وسياسة الخصوصية الخاصة بمساري.
                </AppText>
              </Pressable>

              {errors.terms ? (
                <AppText variant="caption" color={colors.statusError}>
                  {errors.terms}
                </AppText>
              ) : null}
            </View>

            <Button title="إنشاء الحساب" onPress={submit} />

            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.replace('/auth/login')}
              style={styles.loginLink}>
              <AppText variant="caption" color={colors.textSecondary}>
                لديك حساب بالفعل؟ تسجيل الدخول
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
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgSurface,
  },
  backIcon: {
    transform: [{ scaleX: -1 }],
  },
  form: {
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  rules: {
    gap: spacing.xs,
    marginTop: -spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  ruleRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  termsBlock: {
    gap: spacing.xs,
  },
  termsRow: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.bgAccent,
    borderColor: colors.textPrimary,
  },
  termsText: {
    flex: 1,
  },
  loginLink: {
    alignSelf: 'center',
  },
});
