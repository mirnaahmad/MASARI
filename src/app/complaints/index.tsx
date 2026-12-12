import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useComplaints } from '@/context/complaints';
import { formatDateTime } from '@/data/format';
import {
  complaintStatusLabels,
  complaintTypeLabels,
  type ComplaintStatus,
} from '@/data/types';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

type Filter = 'all' | ComplaintStatus;

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'الكل' },
  { value: 'pending', label: complaintStatusLabels.pending },
  { value: 'in_review', label: complaintStatusLabels.in_review },
  { value: 'resolved', label: complaintStatusLabels.resolved },
];

const statusTone: Record<ComplaintStatus, { background: string }> = {
  pending: { background: colors.bgAccent },
  in_review: { background: colors.bgMuted },
  resolved: { background: colors.statusSuccessSubtle },
};

export default function ComplaintsScreen() {
  const router = useRouter();
  const { complaints } = useComplaints();
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(
    () => (filter === 'all' ? complaints : complaints.filter((item) => item.status === filter)),
    [complaints, filter],
  );

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <PageHeader title="الشكاوى" subtitle="متابعة شكاواك وطلبات التعويض" />

        <Button
          title="تقديم شكوى جديدة"
          variant="accent"
          icon="plus"
          onPress={() => router.push('/complaints/new')}
        />

        <View style={styles.filters}>
          {filters.map((item) => {
            const selected = item.value === filter;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="button"
                onPress={() => setFilter(item.value)}
                style={({ pressed }) => [
                  styles.filterChip,
                  selected && styles.filterChipSelected,
                  pressed && styles.pressed,
                ]}>
                <AppText
                  variant="caption"
                  color={selected ? colors.textPrimary : colors.textSecondary}
                  style={styles.boldText}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.list}>
          {visible.map((complaint) => (
            <Pressable
              key={complaint.id}
              accessibilityRole="button"
              onPress={() => router.push(`/complaints/${complaint.id}`)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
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

              <AppText variant="bodyLg" numberOfLines={2}>
                {complaint.subject}
              </AppText>

              <View style={styles.cardFoot}>
                <View style={styles.typeRow}>
                  <Icon name="message" size={14} color={colors.textSecondary} />
                  <AppText variant="caption" color={colors.textSecondary}>
                    {complaintTypeLabels[complaint.type]}
                  </AppText>
                </View>
                <Icon name="chevron" size={18} color={colors.textSecondary} />
              </View>
            </Pressable>
          ))}
        </View>

        {visible.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="check" size={34} color={colors.textSecondary} />
            <AppText variant="h2" align="center">
              لا توجد شكاوى
            </AppText>
            <AppText variant="caption" align="center">
              لا توجد شكاوى ضمن هذا التصنيف حالياً.
            </AppText>
          </View>
        ) : null}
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
  filters: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgSurface,
  },
  filterChipSelected: {
    backgroundColor: colors.bgAccent,
    borderColor: colors.textPrimary,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadow,
    shadowOpacity: 0.05,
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
  cardFoot: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  pressed: {
    opacity: 0.85,
  },
});
