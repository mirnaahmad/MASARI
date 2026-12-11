import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui/text';
import { routes, stops } from '@/data/mock';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const recentPlaces = ['ساحة الساعة', 'جامعة البعث', 'باب تدمر'];

export default function SearchRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const term = query.trim();
    if (!term) return stops;
    return stops.filter(
      (stop) => stop.name.includes(term) || stop.area.includes(term),
    );
  }, [query]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          hitSlop={12}
          onPress={() => router.back()}>
          <Icon name="chevron" size={24} color={colors.textPrimary} style={styles.back} />
        </Pressable>
        <AppText variant="h2">إلى أين تريد الذهاب اليوم؟</AppText>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.fields}>
        <View style={styles.field}>
          <Icon name="pin" size={20} color={colors.textSecondary} />
          <AppText variant="bodySm" color={colors.textSecondary} style={styles.flex}>
            من أين؟ — موقعك الحالي
          </AppText>
        </View>

        <View style={[styles.field, styles.destinationField]}>
          <Icon name="search" size={20} color={colors.textPrimary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="إلى أين؟"
            placeholderTextColor={colors.textSecondary}
            autoFocus
            style={styles.input}
          />
          {query.length > 0 ? (
            <Pressable hitSlop={10} onPress={() => setQuery('')}>
              <Icon name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {query.length === 0 ? (
          <>
            <AppText variant="caption" color={colors.textSecondary} style={styles.sectionLabel}>
              المواقع الأخيرة
            </AppText>
            <View style={styles.chips}>
              {recentPlaces.map((place) => (
                <Pressable
                  key={place}
                  onPress={() => setQuery(place)}
                  style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
                  <Icon name="clock" size={16} color={colors.textSecondary} />
                  <AppText variant="caption">{place}</AppText>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <AppText variant="caption" color={colors.textSecondary} style={styles.sectionLabel}>
          {query ? 'نتائج البحث' : 'جميع المحطات'}
        </AppText>

        <View style={styles.results}>
          {results.map((stop) => {
            const route = routes.find((item) => stop.routeIds.includes(item.id));
            return (
              <Pressable
                key={stop.id}
                onPress={() => router.push(`/route/${route?.id ?? routes[0].id}`)}
                style={({ pressed }) => [styles.resultRow, pressed && styles.pressed]}>
                <View style={styles.resultIcon}>
                  <Icon name="pin" size={20} color={colors.textPrimary} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyLg">{stop.name}</AppText>
                  <AppText variant="caption">
                    {stop.area} · خطوط {stop.routeIds.length}
                  </AppText>
                </View>
                <Icon name="chevron" size={18} color={colors.textSecondary} />
              </Pressable>
            );
          })}

          {results.length === 0 ? (
            <View style={styles.empty}>
              <Icon name="search" size={36} color={colors.textSecondary} />
              <AppText variant="h2" style={styles.centerText}>
                لا توجد نتائج
              </AppText>
              <AppText variant="caption" style={styles.centerText}>
                يرجى تجربة اسم محطة أو منطقة أخرى.
              </AppText>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    transform: [{ scaleX: -1 }],
  },
  headerSpacer: {
    width: 24,
  },
  fields: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  field: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing.lg,
    minHeight: 56,
  },
  destinationField: {
    borderColor: colors.bgInverse,
  },
  input: {
    flex: 1,
    ...{ fontFamily: fontFamily.regular, fontSize: 16, color: colors.textPrimary },
    textAlign: 'right',
    writingDirection: 'rtl',
    paddingVertical: 0,
    minHeight: 52,
  },
  content: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...shadow,
    shadowOpacity: 0.04,
  },
  results: {
    gap: spacing.sm,
  },
  resultRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
    shadowOpacity: 0.04,
  },
  resultIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  centerText: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  flex: {
    flex: 1,
  },
});
