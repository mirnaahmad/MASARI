import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FakeQr } from '@/components/fake-qr';
import { Icon } from '@/components/icon';
import { LeafletMap, type MapMarker } from '@/components/map/leaflet-map';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useWallet } from '@/context/wallet';
import { buses, formatMoney, getRoute, routes, stops } from '@/data/mock';
import { useUserLocation } from '@/hooks/use-user-location';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const REFRESH_SECONDS = 15;

export default function TripRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coords } = useUserLocation();
  const { balance } = useWallet();

  const route = getRoute(String(id)) ?? routes[0];
  const bus = buses.find((item) => item.routeId === route.id) ?? buses[0];

  const [secondsLeft, setSecondsLeft] = useState(REFRESH_SECONDS);
  const [seed, setSeed] = useState(1);

  // Stable identity: the countdown re-renders every second and must not
  // push new map data or refit the viewport.
  const fitPadding = useMemo(() => ({ bottom: Math.round(height * 0.52) }), [height]);

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (secondsLeft > 0) return;
    setSeed((value) => value + 1);
    setSecondsLeft(REFRESH_SECONDS);
  }, [secondsLeft]);

  const markers = useMemo<MapMarker[]>(
    () => [
      ...route.stopIds
        .map((stopId) => stops.find((stop) => stop.id === stopId))
        .filter((stop): stop is NonNullable<typeof stop> => Boolean(stop))
        .map<MapMarker>((stop) => ({ id: stop.id, kind: 'stop', location: stop.location })),
      { id: bus.id, kind: 'bus', location: bus.location },
      ...(coords ? [{ id: 'user', kind: 'user' as const, location: coords }] : []),
    ],
    [route, bus, coords],
  );

  return (
    <View style={styles.root}>
      <LeafletMap
        center={bus.location}
        markers={markers}
        polyline={route.polyline}
        interactive={false}
        fitPadding={fitPadding}
        style={styles.map}
      />

      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.liveChip}>
          <View style={styles.liveDot} />
          <AppText variant="caption" style={styles.boldText}>
            الخط {route.number} · الوصول بعد {bus.etaMin} دقائق
          </AppText>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إنهاء الرحلة"
          onPress={() => router.replace('/home')}
          style={styles.closeButton}>
          <Icon name="close" size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.handle} />

        <View style={styles.qrCard}>
          <AppText variant="bodySm" color={colors.textSecondary}>
            امسح الكود عند السائق
          </AppText>
          <FakeQr seed={seed} size={188} />

          <View style={styles.countdown}>
            <Icon name="refresh" size={16} color={colors.textPrimary} />
            <AppText variant="caption" style={styles.boldText}>
              يتجدد خلال {secondsLeft} ثانية
            </AppText>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.flex}>
            <AppText variant="bodySm">{route.name}</AppText>
            <AppText variant="caption">{formatMoney(route.fare)} · الرصيد {formatMoney(balance)}</AppText>
          </View>
          <View style={styles.busBadge}>
            <Icon name="bus" size={16} color={colors.textPrimary} />
            <AppText variant="caption" style={styles.boldText}>
              {route.number}
            </AppText>
          </View>
        </View>

        <Button title="إنهاء الرحلة" variant="secondary" onPress={() => router.replace('/home')} />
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
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  liveChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    ...shadow,
    shadowOpacity: 0.12,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.statusSuccess,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
    shadowOpacity: 0.12,
  },
  sheet: {
    marginTop: 'auto',
    backgroundColor: colors.bgSurface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
    alignItems: 'stretch',
    ...shadow,
    shadowOpacity: 0.18,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.borderSubtle,
  },
  qrCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  countdown: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgPrimary,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  busBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgAccent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  boldText: {
    fontFamily: fontFamily.bold,
  },
  flex: {
    flex: 1,
  },
});
