import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card } from '@/components/ui/section';
import { PageHeader } from '@/components/ui/page-header';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useComplaints } from '@/context/complaints';
import { formatDateLong, formatDateTime } from '@/data/format';
import { getRoute, getStop, trips } from '@/data/mock';
import {
  complaintStatusLabels,
  complaintTypeLabels,
  type ComplaintStatus,
} from '@/data/types';
import { colors, fontFamily, radius, spacing } from '@/theme';

const STATUS_ORDER: ComplaintStatus[] = ['pending', 'in_review', 'resolved'];
const STEP_LABELS = ['تم الاستلام', 'قيد المراجعة', 'تمت المعالجة'];

const statusTone: Record<ComplaintStatus, { background: string }> = {
  pending: { background: colors.bgAccent },
  in_review: { background: colors.bgMuted },
  resolved: { background: colors.statusSuccessSubtle },
};

export default function ComplaintDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { complaints } = useComplaints();

  const complaint = complaints.find((item) => item.id === String(id));

  if (!complaint) {
    return (
      <Screen edges={['top']}>
        <View style={styles.missing}>
          <PageHeader title="تفاصيل الشكوى" />
          <View style={styles.empty}>
            <Icon name="alert" size={34} color={colors.textSecondary} />
            <AppText variant="h2" align="center">
              لم يتم العثور على الشكوى
            </AppText>
            <AppText variant="caption" align="center">
              ربما تم حذفها أو أن الرابط غير صحيح.
            </AppText>
          </View>
        </View>
      </Screen>
    );
  }

  const trip = complaint.tripId ? trips.find((item) => item.id === complaint.tripId) : undefined;
  const route = trip ? getRoute(trip.routeId) : undefined;
  const from = trip ? getStop(trip.fromStopId) : undefined;
  const to = trip ? getStop(trip.toStopId) : undefined;
  const activeStep = STATUS_ORDER.indexOf(complaint.status);

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <PageHeader title="تفاصيل الشكوى" subtitle={`رقم ${complaint.id.toUpperCase()}`} />

        <Card style={styles.card}>
          <View style={styles.cardTop}>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: statusTone[complaint.status].background },
              ]}>
              <AppText variant="caption" style={styles.boldText}>
                {complaintStatusLabels[complaint.status]}
              </AppText>
            </View>
            <AppText variant="caption" color={colors.textSecondary}>
              {formatDateTime(complaint.createdAt)}
            </AppText>
          </View>

          <AppText variant="h2">{complaint.subject}</AppText>

          <View style={styles.metaRow}>
            <Icon name="message" size={15} color={colors.textSecondary} />
            <AppText variant="caption" color={colors.textSecondary}>
              {complaintTypeLabels[complaint.type]}
            </AppText>
          </View>

          <View style={styles.divider} />

          <AppText variant="bodySm" color={colors.textSecondary} style={styles.details}>
            {complaint.details}
          </AppText>
        </Card>

        <Card style={styles.card}>
          <AppText variant="h2">حالة المعالجة</AppText>

          <View style={styles.timeline}>
            {STEP_LABELS.map((label, index) => {
              const done = index <= activeStep;
              const isLast = index === STEP_LABELS.length - 1;
              return (
                <View key={label} style={styles.stepRow}>
                  <View style={styles.stepTrack}>
                    <View style={[styles.dot, done && styles.dotDone]} />
                    {isLast ? null : <View style={[styles.track, done && styles.trackDone]} />}
                  </View>
                  <View style={styles.stepText}>
                    <AppText
                      variant="bodySm"
                      color={done ? colors.textPrimary : colors.textSecondary}>
                      {label}
                    </AppText>
                    {index === activeStep ? (
                      <AppText variant="caption" color={colors.textSecondary}>
                        {complaint.status === 'resolved'
                          ? 'اكتملت المعالجة'
                          : 'قيد المتابعة من فريق الدعم'}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        {complaint.resolution ? (
          <Card style={styles.card}>
            <View style={styles.resolutionHead}>
              <View style={styles.resolutionIcon}>
                <Icon name="check" size={18} color={colors.textPrimary} />
              </View>
              <AppText variant="h2">نتيجة المعالجة</AppText>
            </View>
            <AppText variant="bodySm" color={colors.textSecondary}>
              {complaint.resolution}
            </AppText>
          </Card>
        ) : null}

        {trip && route ? (
          <Card onPress={() => router.push(`/route/${route.id}`)} style={styles.card}>
            <AppText variant="h2">الرحلة المعنية</AppText>

            <View style={styles.tripRow}>
              <View style={styles.tripIcon}>
                <Icon name="bus" size={20} color={colors.textPrimary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodySm">
                  الخط {route.number} — {route.to}
                </AppText>
                <AppText variant="caption">
                  {from?.name} ← {to?.name}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {formatDateLong(trip.startedAt)}
                </AppText>
              </View>
              <Icon name="chevron" size={18} color={colors.textSecondary} />
            </View>
          </Card>
        ) : null}

        <View style={styles.footNote}>
          <Icon name="bell" size={15} color={colors.textSecondary} />
          <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
            سيصلك إشعار عند تحديث حالة الشكوى.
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
  missing: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.lg,
  },
  card: {
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
  metaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginVertical: spacing.xs,
  },
  details: {
    lineHeight: 24,
  },
  timeline: {
    marginTop: spacing.xs,
  },
  stepRow: {
    flexDirection: 'row-reverse',
    alignItems: 'stretch',
    gap: spacing.md,
    minHeight: 52,
  },
  stepTrack: {
    width: 12,
    alignItems: 'center',
    paddingTop: 5,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    borderWidth: 2.5,
    borderColor: colors.borderSubtle,
  },
  dotDone: {
    borderColor: colors.bgInverse,
    backgroundColor: colors.bgAccent,
  },
  track: {
    width: 2,
    flex: 1,
    backgroundColor: colors.borderSubtle,
  },
  trackDone: {
    backgroundColor: colors.bgInverse,
  },
  stepText: {
    flex: 1,
    paddingBottom: spacing.sm,
  },
  resolutionHead: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
  },
  resolutionIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  tripIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footNote: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  flex: {
    flex: 1,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
});
