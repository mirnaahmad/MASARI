import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { PageHeader } from '@/components/ui/page-header';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useNotifications } from '@/context/notifications';
import { formatDateTime } from '@/data/format';
import type { AppNotification } from '@/data/types';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const kindIcons: Record<AppNotification['kind'], IconName> = {
  trip: 'bus',
  wallet: 'wallet',
  complaint: 'message',
};

export default function NotificationsScreen() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <PageHeader
          title="الإشعارات"
          subtitle={unreadCount > 0 ? `${unreadCount} إشعارات غير مقروءة` : 'جميع الإشعارات مقروءة'}
          action={
            unreadCount > 0 ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={markAllRead}
                style={({ pressed }) => [styles.markAll, pressed && styles.pressed]}>
                <AppText variant="caption" color={colors.textPrimary} style={styles.boldText}>
                  تعليم الكل كمقروء
                </AppText>
              </Pressable>
            ) : undefined
          }
        />

        <View style={styles.list}>
          {notifications.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: !item.read }}
              onPress={() => markRead(item.id)}
              style={({ pressed }) => [
                styles.card,
                !item.read && styles.cardUnread,
                pressed && styles.pressed,
              ]}>
              <View style={[styles.icon, !item.read && styles.iconUnread]}>
                <Icon name={kindIcons[item.kind]} size={20} color={colors.textPrimary} />
              </View>

              <View style={styles.flex}>
                <View style={styles.titleRow}>
                  <AppText
                    variant="bodySm"
                    style={[styles.flex, !item.read && styles.boldText]}
                    numberOfLines={1}>
                    {item.title}
                  </AppText>
                  {!item.read ? <View style={styles.unreadDot} /> : null}
                </View>

                <AppText variant="caption" color={colors.textSecondary}>
                  {item.body}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary} style={styles.time}>
                  {formatDateTime(item.createdAt)}
                </AppText>
              </View>
            </Pressable>
          ))}
        </View>

        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="bell" size={34} color={colors.textSecondary} />
            <AppText variant="h2" align="center">
              لا توجد إشعارات
            </AppText>
            <AppText variant="caption" align="center">
              ستظهر هنا تحديثات الرحلات والمحفظة والشكاوى.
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
  markAll: {
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.04,
  },
  cardUnread: {
    borderWidth: 1.5,
    borderColor: colors.bgAccent,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconUnread: {
    backgroundColor: colors.statusSuccessSubtle,
  },
  titleRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.bgInverse,
  },
  time: {
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  flex: {
    flex: 1,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  pressed: {
    opacity: 0.85,
  },
});
