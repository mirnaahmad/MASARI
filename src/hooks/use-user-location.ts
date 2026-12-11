import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import { HOMS_CENTER } from '@/data/mock';
import type { LatLng } from '@/data/types';

export type LocationPermission = 'unknown' | 'granted' | 'denied';

/**
 * Device location with Homs as the fallback. The map is always centred on
 * the user when permission is granted, otherwise on the city centre.
 */
export function useUserLocation() {
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [permission, setPermission] = useState<LocationPermission>('unknown');
  const [loading, setLoading] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const readPosition = useCallback(async (): Promise<LatLng | null> => {
    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const next: LatLng = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      if (mounted.current) setCoords(next);
      return next;
    } catch {
      return null;
    }
  }, []);

  const locate = useCallback(async (): Promise<LatLng | null> => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (mounted.current) setPermission('denied');
        return null;
      }
      if (mounted.current) setPermission('granted');
      return await readPosition();
    } catch {
      if (mounted.current) setPermission('denied');
      return null;
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [readPosition]);

  // If the permission was already granted, show the position right away.
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (!active || status !== 'granted') return;
        setPermission('granted');
        await readPosition();
      } catch {
        // web without geolocation support — keep the Homs fallback
      }
    })();

    return () => {
      active = false;
      mounted.current = false;
    };
  }, [readPosition]);

  return {
    coords,
    permission,
    loading,
    locate,
    /** Coordinates to draw when the device position is unknown. */
    fallback: HOMS_CENTER,
    hasLocation: coords !== null,
  };
}
