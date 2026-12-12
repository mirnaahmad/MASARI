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
import { useComplaints } from '@/context/complaints';
import { useNotifications } from '@/context/notifications';
import { formatDateTime } from '@/data/format';
import { getRoute, trips } from '@/data/mock';
import { complaintTypeLabels, type ComplaintType } from '@/data/types';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const typeIcons: Record<ComplaintType, IconName> = {
  wrong_charge: 'wallet',
  driver_behavior: 'person',
  delay: 'clock',
  other: 'message',
};

const types = Object.keys(complaintTypeLabels) as ComplaintType[];

export default function NewComplaintScreen() {
  const router = useRouter();
  const { addComplaint } = useComplaints();
  const { addNotification } = useNotifications();

  const [type, setType] = useState<ComplaintType>('wrong_charge');
  const [tripId, setTripId] = useState<string | undefined>(undefined);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [subjectError, setSubjectError] = useState<string>();
  const [detailsError, setDetailsError] = useState<string>();

  const submit = () => {
    let valid = true;

    if (subject.trim().length < 6) {
      setSubjectError('يرجى إدخال موضوع واضح لا يقل عن ٦ أحرف.');
      valid = false;
    } else {
      setSubjectError(undefined);
    }

    if (details.trim().length < 15) {
      setDetailsError('يرجى شرح المشكلة بتفاصيل كافية (١٥ حرفاً على الأقل).');
      valid = false;
    } else {
      setDetailsError(undefined);
    }

    if (!valid) return;

    const id = addComplaint({
      type,
      subject: subject.trim(),
      details: details.trim(),
      tripId,
    });

    addNotification({
      title: 'تم استلام شكوتك',
      body: 'تم تسجيل الشكوى وسيتم مراجعتها خلال ٢٤ ساعة.',
      kind: 'complaint',
    });

    router.replace(`/complaints/${id}`);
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
          <PageHeader title="شكوى جديدة" subtitle="ساعدنا على تحسين خدمة النقل" />

          <View style={styles.card}>
            <AppText variant="h2">نوع الشكوى</AppText>

            <View style={styles.chips}>
              {types.map((value) => {
                const selected = value === type;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setType(value)}
                    style={({ pressed }) => [
                      styles.typeChip,
                      selected && styles.chipSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Icon
                      name={typeIcons[value]}
                      size={16}
                      color={selected ? colors.textPrimary : colors.textSecondary}
                    />
                    <AppText
                      variant="caption"
                      color={selected ? colors.textPrimary : colors.textSecondary}
                      style={styles.boldText}>
                      {complaintTypeLabels[value]}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.card}>
            <AppText variant="h2">الرحلة المعنية</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              اختيار الرحلة يساعدنا على مراجعة العملية بسرعة (اختياري).
            </AppText>

            <View style={styles.chips}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: !tripId }}
                onPress={() => setTripId(undefined)}
                style={({ pressed }) => [
                  styles.tripChip,
                  !tripId && styles.chipSelected,
                  pressed && styles.pressed,
                ]}>
                <AppText
                  variant="caption"
                  color={!tripId ? colors.textPrimary : colors.textSecondary}
                  style={styles.boldText}>
                  بدون رحلة
                </AppText>
              </Pressable>

              {trips.map((trip) => {
                const route = getRoute(trip.routeId);
                const selected = trip.id === tripId;
                return (
                  <Pressable
                    key={trip.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setTripId(trip.id)}
                    style={({ pressed }) => [
                      styles.tripChip,
                      selected && styles.chipSelected,
                      pressed && styles.pressed,
                    ]}>
                    <AppText
                      variant="caption"
                      color={selected ? colors.textPrimary : colors.textSecondary}
                      style={styles.boldText}>
                      الخط {route?.number} · {formatDateTime(trip.startedAt).split(' · ')[0]}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <TextField
            label="الموضوع"
            value={subject}
            onChangeText={(value) => {
              setSubject(value);
              setSubjectError(undefined);
            }}
            placeholder="ملخص قصير للمشكلة"
            icon="message"
            maxLength={80}
            error={subjectError}
          />

          <TextField
            label="التفاصيل"
            value={details}
            onChangeText={(value) => {
              setDetails(value);
              setDetailsError(undefined);
            }}
            placeholder="اذكر وقت الرحلة، رقم الخط، ووصفاً دقيقاً لما حدث"
            icon="alert"
            multiline
            numberOfLines={5}
            maxLength={600}
            error={detailsError}
          />

          <Button title="إرسال الشكوى" variant="accent" onPress={submit} />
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
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow,
    shadowOpacity: 0.05,
  },
  chips: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgPrimary,
  },
  tripChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgPrimary,
  },
  chipSelected: {
    backgroundColor: colors.bgAccent,
    borderColor: colors.textPrimary,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  pressed: {
    opacity: 0.85,
  },
});
