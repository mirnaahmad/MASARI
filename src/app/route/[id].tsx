import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LeafletMap, type MapMarker } from '@/components/map/leaflet-map';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useWallet } from '@/context/wallet';
import { buses, formatMoney, getRoute, routes, stops } from '@/data/mock';
import { useUserLocation } from '@/hooks/use-user-location';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

export default function RouteDetailsRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coords } = useUserLocation();
  const { balance, payFare } = useWallet();

  const route = getRoute(String(id)) ?? routes[0];
  const routeStops = useMemo(
    () =>
      route.stopIds
        .map((stopId) => stops.find((stop) => stop.id === stopId))
        .filter((stop): stop is NonNullable<typeof stop> => Boolean(stop)),
    [route],
  );
  const bus = buses.find((item) => item.routeId === route.id) ?? buses[0];
  const insufficient = balance < route.fare;

  const startTrip = () => {
    if (insufficient) {
      router.push('/wallet');
      return;
    }

    payFare(route.fare, `رحلة الخط ${route.number} — ${route.to}`);
    router.push(`/trip/${route.id}`);
  };

  // Keep a stable object so the map is not re-fitted on every render.
  const fitPadding = useMemo(() => ({ bottom: Math.round(height * 0.46) }), [height]);

  const markers = useMemo<MapMarker[]>(
    () => [
      ...routeStops.map<MapMarker>((stop) => ({
        id: stop.id,
        kind: 'stop',
        location: stop.location,
      })),
      { id: bus.id, kind: 'bus', location: bus.location },
      ...(coords ? [{ id: 'user', kind: 'user' as const, location: coords }] : []),
    ],
    [routeStops, bus, coords],
  );

  return (
    <View style={styles.root}>
      <LeafletMap
        center={routeStops[0]?.location ?? bus.location}
        markers={markers}
        polyline={route.polyline}
        fitPadding={fitPadding}
        style={styles.map}
      />

      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={() => router.back()}
          style={styles.roundButton}>
          <Icon name="chevron" size={22} color={colors.textPrimary} style={styles.back} />
        </Pressable>

        <View style={styles.lineChip}>
          <AppText variant="bodySm" style={styles.boldText}>
            خط {route.number} — {route.to}
          </AppText>
        </View>
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.handle} />

        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
          <View style={styles.sheetHeader}>
            <View style={styles.flex}>
              <AppText variant="h2">{route.name}</AppText>
              <AppText variant="caption">
                {routeStops.length} محطات · {route.durationMin} دقيقة ·{' '}
                {formatMoney(route.fare)}
              </AppText>
            </View>

            <View style={styles.etaBadge}>
              <Icon name="clock" size={14} color={colors.textPrimary} />
              <AppText variant="caption" style={styles.boldText}>
                {bus.etaMin} دقائق
              </AppText>
            </View>
          </View>

          <View style={styles.busRow}>
            <View style={styles.busIcon}>
              <Icon name="bus" size={18} color={colors.textPrimary} />
            </View>
            <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
              رقم اللوحة {bus.plate} · {route.seatsTaken}/{route.capacity} راكب
            </AppText>
            <AppText variant="caption" style={styles.boldText}>
              رصيدك {formatMoney(balance)}
            </AppText>
          </View>

          <View style={styles.timeline}>
            {routeStops.map((stop, index) => {
              const isLast = index === routeStops.length - 1;
              return (
                <View key={stop.id} style={styles.stopRow}>
                  <View style={styles.stopTrack}>
                    <View style={[styles.dot, isLast && styles.dotLast]} />
                    {isLast ? null : <View style={styles.track} />}
                  </View>

                  <View style={styles.flex}>
                    <AppText variant="bodySm">{stop.name}</AppText>
                    <AppText variant="caption">{stop.area}</AppText>
                  </View>

                  <AppText variant="caption" color={colors.textSecondary}>
                    {bus.etaMin + index * 4} د
                  </AppText>
                </View>
              );
            })}
          </View>
        </ScrollView>

        {insufficient ? (
          <View style={styles.insufficient}>
            <Icon name="alert" size={16} color={colors.statusError} />
            <AppText variant="caption" color={colors.statusError} style={styles.flex}>
              الرصيد غير كافٍ لتغطية الأجرة. يرجى شحن المحفظة للمتابعة.
            </AppText>
          </View>
        ) : null}

        <Button
          title={insufficient ? 'شحن الرصيد' : 'ابدأ الرحلة'}
          variant="accent"
          icon={insufficient ? 'plus' : undefined}
          onPress={startTrip}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  map: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
    shadowOpacity: 0.12,
  },
  back: {
    transform: [{ scaleX: -1 }],
  },
  lineChip: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    ...shadow,
    shadowOpacity: 0.12,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  sheet: {
    marginTop: 'auto',
    backgroundColor: colors.bgSurface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    maxHeight: '58%',
    gap: spacing.md,
    ...shadow,
    shadowOpacity: 0.16,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.borderSubtle,
  },
  sheetHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  etaBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  busRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgPrimary,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  busIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insufficient: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.statusErrorSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  timeline: {
    gap: 0,
  },
  stopRow: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: spacing.md,
    minHeight: 46,
  },
  stopTrack: {
    alignItems: 'center',
    width: 12,
    paddingTop: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    borderWidth: 2.5,
    borderColor: colors.bgInverse,
  },
  dotLast: {
    backgroundColor: colors.bgAccent,
    borderColor: colors.textPrimary,
  },
  track: {
    width: 2,
    flex: 1,
    backgroundColor: colors.borderSubtle,
  },
  flex: {
    flex: 1,
  },
});
