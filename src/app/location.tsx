import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { LeafletMap, type MapMarker } from '@/components/map/leaflet-map';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { distanceKm, HOMS_CENTER, stops } from '@/data/mock';
import { useUserLocation } from '@/hooks/use-user-location';
import { colors, radius, spacing } from '@/theme';

export default function LocationRoute() {
  const router = useRouter();
  const { coords, permission, loading, locate } = useUserLocation();

  const center = coords ?? HOMS_CENTER;

  const markers = useMemo<MapMarker[]>(() => {
    const nearest = [...stops]
      .filter((stop) => !coords || distanceKm(coords, stop.location) > 0.15)
      .sort((a, b) => distanceKm(center, a.location) - distanceKm(center, b.location))
      .slice(0, 4);

    return [
      ...(coords ? [{ id: 'user', kind: 'user' as const, location: coords }] : []),
      ...nearest.map<MapMarker>((stop) => ({
        id: stop.id,
        kind: 'stop',
        location: stop.location,
      })),
    ];
  }, [center, coords]);

  const goHome = () => router.replace('/home');

  const handleAllow = async () => {
    const position = await locate();
    if (!position) {
      goHome();
    }
  };

  return (
    <Screen edges={['top', 'bottom']} padded>
      <View style={styles.body}>
        <View style={styles.iconCircle}>
          <Icon name="pin" size={40} color={colors.textPrimary} />
        </View>

        <AppText variant="display" style={styles.title}>
          نحتاج إلى معرفة موقعك
        </AppText>
        <AppText variant="bodyLg" color={colors.textSecondary} style={styles.subtitle}>
          نستخدم موقعك لعرض أقرب المحطات والحافلات إليك، ولا نشاركه مع أي جهة أخرى.
        </AppText>

        <View style={styles.mapCard}>
          <LeafletMap
            center={center}
            markers={markers}
            interactive={false}
            zoom={12}
            style={styles.map}
          />
          {coords ? (
            <View style={styles.mapBadge}>
              <View style={styles.liveDot} />
              <AppText variant="caption" style={styles.boldText}>
                تم تحديد موقعك الحالي
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText variant="caption" style={styles.note}>
          يمكنك تغيير إذن الموقع لاحقاً من إعدادات الجهاز.
        </AppText>
      </View>

      <View style={styles.actions}>
        {coords ? (
          <Button title="متابعة" onPress={goHome} />
        ) : (
          <Button
            title="السماح بالموقع"
            onPress={handleAllow}
            loading={loading}
            icon={permission === 'denied' ? 'refresh' : 'pin'}
          />
        )}

        {coords ? null : (
          <Button title="ليس الآن" variant="secondary" onPress={goHome} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: radius.full,
    backgroundColor: colors.bgAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  mapCard: {
    alignSelf: 'stretch',
    height: 236,
    marginTop: spacing.sm,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.bgSurface,
  },
  map: {
    flex: 1,
  },
  mapBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.statusSuccess,
  },
  boldText: {
    fontWeight: '600',
  },
  note: { 
    textAlign: 'center',
  },
  actions: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
});
