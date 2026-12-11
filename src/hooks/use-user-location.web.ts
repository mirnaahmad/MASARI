import { useCallback, useEffect, useRef, useState } from 'react';

import { HOMS_CENTER } from '@/data/mock';
import type { LatLng } from '@/data/types';

export type LocationPermission = 'unknown' | 'granted' | 'denied';

function readPosition(): Promise<LatLng | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}

/**
 * Web build: browser geolocation only, so the server render never imports
 * the native expo-location module. Fallback is always Homs.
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

  const locate = useCallback(async (): Promise<LatLng | null> => {
    setLoading(true);
    const next = await readPosition();
    if (mounted.current) {
      setCoords(next);
      setPermission(next ? 'granted' : 'denied');
      setLoading(false);
    }
    return next;
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        if (typeof navigator === 'undefined' || !navigator.permissions) return;
        const status = await navigator.permissions.query({ name: 'geolocation' });
        if (!active || status.state !== 'granted') return;
        setPermission('granted');
        const next = await readPosition();
        if (active && next) setCoords(next);
      } catch {
        // no permission API — wait for an explicit request
      }
    })();

    return () => {
      active = false;
      mounted.current = false;
    };
  }, []);

  return {
    coords,
    permission,
    loading,
    locate,
    fallback: HOMS_CENTER,
    hasLocation: coords !== null,
  };
}
