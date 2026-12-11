import type { LatLng } from '@/data/types';

export type MapMarkerKind = 'stop' | 'bus' | 'user';

export type MapMarker = {
  id: string;
  location: LatLng;
  kind: MapMarkerKind;
  label?: string;
};

export type LeafletData = {
  center: LatLng;
  zoom: number;
  markers: MapMarker[];
  polyline: LatLng[];
  interactive: boolean;
  fit: boolean;
  /** Extra space kept free when fitting, e.g. for a bottom sheet. */
  fitPadding?: { top?: number; right?: number; bottom?: number; left?: number };
};

const markerStyles = `
  .m-stop { width:18px;height:18px;border-radius:999px;background:#fff;border:4px solid #0B1F38;box-shadow:0 1px 5px rgba(11,31,56,.4); }
  .m-bus { width:40px;height:40px;border-radius:999px;background:#87FF38;border:3px solid #0B1F38;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(11,31,56,.35); }
  .m-user { width:20px;height:20px;border-radius:999px;background:#2F80ED;border:3px solid #fff;box-shadow:0 0 0 9px rgba(47,128,237,.20); }
`;

function busIconMarkup() {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B1F38" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3H18a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M4 11H20"/><path d="M8 14.5H8.01M16 14.5H16.01"/><path d="M7 18V20M17 18V20"/></svg>`;
}

function markerIcon(kind: MapMarkerKind) {
  if (kind === 'bus') {
    return `L.divIcon({ className:'', html:'<div class="m-bus">${busIconMarkup()}</div>', iconSize:[40,40], iconAnchor:[20,20] })`;
  }
  if (kind === 'user') {
    return `L.divIcon({ className:'', html:'<div class="m-user"></div>', iconSize:[20,20], iconAnchor:[10,10] })`;
  }
  return `L.divIcon({ className:'', html:'<div class="m-stop"></div>', iconSize:[18,18], iconAnchor:[9,9] })`;
}

/**
 * Builds the Leaflet page used inside the WebView (same library version
 * as the admin dashboard: leaflet@1.9.4 + OpenStreetMap tiles).
 */
export function buildLeafletHtml(data: LeafletData): string {
  const json = JSON.stringify(data);

  return `<!doctype html>
<html dir="ltr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height:100%; width:100%; margin:0; background:#EDEFF2; }
    .leaflet-attribution-flag { display:none !important; }
    .leaflet-control-attribution {
      font: 9px/1.4 system-ui, sans-serif;
      background: rgba(255,255,255,.78);
      color:#7A8CA5;
      padding:1px 6px;
      border-radius:8px;
      margin:0 6px 6px 6px !important;
      max-width:calc(100% - 12px);
    }
    .leaflet-control-attribution a { color:#7A8CA5; }
    ${markerStyles}
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var DATA = ${json};
    var map = L.map('map', {
      zoomControl: false,
      attributionControl: false,
      dragging: DATA.interactive,
      touchZoom: DATA.interactive,
      doubleClickZoom: DATA.interactive,
      scrollWheelZoom: false,
      boxZoom: false,
      keyboard: false,
      tap: DATA.interactive,
      minZoom: 11,
      maxZoom: 19
    }).setView([DATA.center.latitude, DATA.center.longitude], DATA.zoom);

    L.control.attribution({ prefix: false, position: 'bottomleft' }).addTo(map);

    // OpenStreetMap keeps Arabic street names over Homs at every zoom level.
    var baseLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      subdomains: 'abc',
      maxZoom: 19,
      maxNativeZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // Backup style (humanitarian) if the main tile server stops responding.
    var hotLayer = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
      subdomains: 'ab',
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    });

    var fellBack = false;
    baseLayer.on('tileerror', function () {
      if (fellBack) return;
      fellBack = true;
      map.removeLayer(baseLayer);
      hotLayer.addTo(map);
    });

    var layer = L.layerGroup().addTo(map);

    function render() {
      layer.clearLayers();

      if (DATA.polyline && DATA.polyline.length > 1) {
        L.polyline(DATA.polyline.map(function (p) { return [p.latitude, p.longitude]; }), {
          color: '#FFFFFF', weight: 9, opacity: 0.9, lineCap: 'round', lineJoin: 'round'
        }).addTo(layer);

        L.polyline(DATA.polyline.map(function (p) { return [p.latitude, p.longitude]; }), {
          color: '#0B1F38', weight: 6, opacity: 1, lineCap: 'round', lineJoin: 'round'
        }).addTo(layer);

        L.polyline(DATA.polyline.map(function (p) { return [p.latitude, p.longitude]; }), {
          color: '#87FF38', weight: 3, opacity: 0.9, lineCap: 'round'
        }).addTo(layer);
      }

      var user = DATA.markers.filter(function (m) { return m.kind === 'user'; })[0];

      DATA.markers.forEach(function (m) {
        // Do not stack a stop marker on top of the user's own position.
        if (m.kind === 'stop' && user) {
          var dLat = m.location.latitude - user.location.latitude;
          var dLng = m.location.longitude - user.location.longitude;
          if (Math.sqrt(dLat * dLat + dLng * dLng) < 0.0004) return;
        }

        var marker = L.marker([m.location.latitude, m.location.longitude], {
          icon: ICONS[m.kind] || ICONS.stop,
          interactive: true,
          keyboard: false,
          zIndexOffset: m.kind === 'user' ? 1000 : m.kind === 'bus' ? 500 : 0
        }).addTo(layer);
        marker.on('click', function () {
          post({ type: 'marker', id: m.id });
        });
      });
    }

    var ICONS = {
      stop: ${markerIcon('stop')},
      bus: ${markerIcon('bus')},
      user: ${markerIcon('user')}
    };

    function post(payload) {
      var msg = JSON.stringify(payload);
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent !== window) {
        window.parent.postMessage(msg, '*');
      }
    }

    function fitIfNeeded() {
      if (!DATA.fit || !DATA.markers.length) return;
      var points = DATA.markers.map(function (m) { return [m.location.latitude, m.location.longitude]; });
      if (points.length === 1) {
        map.setView(points[0], DATA.zoom);
      } else {
        var p = DATA.fitPadding || {};
        map.fitBounds(L.latLngBounds(points).pad(0.12), {
          animate: false,
          maxZoom: 16,
          paddingTopLeft: [p.left || 0, p.top || 0],
          paddingBottomRight: [p.right || 0, p.bottom || 0]
        });
      }
    }

    window.setData = function (next) {
      DATA = next;
      render();
      fitIfNeeded();
    };

    // The web build keeps a single iframe and pushes updates over postMessage,
    // so the tile layer is never reloaded on re-render.
    window.addEventListener('message', function (event) {
      var payload = event.data;
      if (payload && payload.__leaflet && payload.data) {
        window.setData(payload.data);
      }
    });

    render();
    fitIfNeeded();

    setTimeout(function () {
      map.invalidateSize();
      fitIfNeeded();
    }, 250);
  </script>
</body>
</html>`;
}
