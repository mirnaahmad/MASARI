import { createElement, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { LatLng } from '@/data/types';

import { buildLeafletHtml, type LeafletData, type MapMarker } from './map-html';

export type { MapMarker, MapMarkerKind } from './map-html';

type LeafletMapProps = {
  center: LatLng;
  zoom?: number;
  markers?: MapMarker[];
  polyline?: LatLng[];
  interactive?: boolean;
  fit?: boolean;
  fitPadding?: LeafletData['fitPadding'];
  onMarkerPress?: (id: string) => void;
  style?: StyleProp<ViewStyle>;
};

const Iframe = 'iframe' as unknown as React.ComponentType<{
  ref?: React.Ref<HTMLIFrameElement>;
  srcDoc: string;
  title: string;
  style: React.CSSProperties;
  onLoad?: () => void;
}>;

/**
 * Web fallback: the same Leaflet page rendered inside a single iframe.
 * Updates are pushed with postMessage so tiles are not reloaded on re-render.
 */
export function LeafletMap({
  center,
  zoom = 14,
  markers,
  polyline,
  interactive = true,
  fit = true,
  fitPadding,
  onMarkerPress,
  style,
}: LeafletMapProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const data = useMemo<LeafletData>(
    () => ({
      center,
      zoom,
      markers: markers ?? [],
      polyline: polyline ?? [],
      interactive,
      fit,
      fitPadding,
    }),
    [center, zoom, markers, polyline, interactive, fit, fitPadding],
  );

  const dataRef = useRef(data);
  dataRef.current = data;

  // Built once — later updates go through postMessage.
  const initialHtml = useMemo(() => buildLeafletHtml(data), []); // eslint-disable-line react-hooks/exhaustive-deps

  const push = () => {
    const target = iframeRef.current?.contentWindow;
    if (!target) return;
    target.postMessage({ __leaflet: true, data: dataRef.current }, '*');
  };

  useEffect(() => {
    push();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handler = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(String(event.data)) as { type?: string; id?: string };
        if (payload.type === 'marker' && payload.id) onMarkerPress?.(payload.id);
      } catch {
        // ignore non-JSON messages
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onMarkerPress]);

  return (
    <View style={[styles.container, style]}>
      {createElement(Iframe, {
        ref: iframeRef,
        srcDoc: initialHtml,
        title: 'map',
        style: { border: 'none', width: '100%', height: '100%' },
        onLoad: push,
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
});
