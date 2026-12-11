import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import {
  WebView as RNWebView,
  type WebViewMessageEvent,
  type WebViewProps,
} from 'react-native-webview';

import type { LatLng } from '@/data/types';

import { buildLeafletHtml, type LeafletData, type MapMarker } from './map-html';

export type { MapMarker, MapMarkerKind } from './map-html';

/**
 * react-native-webview types break generic inference with React 19,
 * so the component is narrowed to its props + the imperative API we use.
 */
type WebViewHandle = { injectJavaScript: (script: string) => void };
const WebView = RNWebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebViewHandle> }
>;

type LeafletMapProps = {
  center: LatLng;
  zoom?: number;
  markers?: MapMarker[];
  polyline?: LatLng[];
  interactive?: boolean;
  /** Auto-fit the viewport around all markers (ignores center/zoom once loaded). */
  fit?: boolean;
  /** Extra space kept free when fitting, e.g. for a bottom sheet. */
  fitPadding?: LeafletData['fitPadding'];
  onMarkerPress?: (id: string) => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Leaflet + OpenStreetMap inside a WebView — mirrors the admin dashboard map.
 * Data updates are pushed with injectJavaScript, so the tile layer is not reloaded.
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
  const webviewRef = useRef<WebViewHandle>(null);
  const readyRef = useRef(false);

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

  // The page is built once; later changes go through window.setData().
  const initialHtml = useMemo(() => buildLeafletHtml(data), []); // eslint-disable-line react-hooks/exhaustive-deps

  const push = () => {
    if (!readyRef.current) return;
    webviewRef.current?.injectJavaScript(
      `window.setData && window.setData(${JSON.stringify(dataRef.current)}); true;`,
    );
  };

  useEffect(() => {
    push();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data) as { type?: string; id?: string };
      if (payload.type === 'marker' && payload.id) {
        onMarkerPress?.(payload.id);
      }
    } catch {
      // ignore non-JSON messages
    }
  };

  return (
    <WebView
      ref={webviewRef}
      source={{ html: initialHtml }}
      originWhitelist={['*']}
      style={[styles.webview, style]}
      containerStyle={styles.container}
      onMessage={handleMessage}
      onLoadEnd={() => {
        readyRef.current = true;
        push();
      }}
      scrollEnabled={false}
      overScrollMode="never"
      bounces={false}
      javaScriptEnabled
      domStorageEnabled
      androidLayerType="hardware"
      allowsInlineMediaPlayback
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: '#EDEFF2',
  },
});
