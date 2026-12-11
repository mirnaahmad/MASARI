const fs = require('fs');
const http = require('http');
const PORT = 9223;
const BASE = 'http://localhost:8083';

function request(method, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: PORT, path, method }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  for (let i = 0; i < 80; i += 1) {
    try { await request('GET', '/json/version'); break; } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  const created = JSON.parse(await request('PUT', '/json/new?about:blank'));
  const ws = new WebSocket(created.webSocketDebuggerUrl);
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = (event) => {
    const m = JSON.parse(event.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId; pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  await new Promise((r) => (ws.onopen = r));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setGeolocationOverride', { latitude: 34.7322, longitude: 36.7164, accuracy: 30 });
  await send('Browser.grantPermissions', { origin: BASE, permissions: ['geolocation'] });
  await send('Page.navigate', { url: `${BASE}/route/r12` });
  await new Promise((r) => setTimeout(r, 12000));

  const info = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const f = document.querySelector('iframe');
      if (!f) return { iframe: null };
      const w = f.contentWindow;
      const mapEl = w.document.getElementById('map');
      const rect = f.getBoundingClientRect();
      return {
        iframe: { w: rect.width, h: rect.height, top: rect.top },
        inner: { w: w.innerWidth, h: w.innerHeight },
        mapEl: mapEl ? { h: mapEl.clientHeight, w: mapEl.clientWidth } : null,
        tiles: w.document.querySelectorAll('.leaflet-tile').length,
        loaded: w.document.querySelectorAll('.leaflet-tile-loaded').length,
        zoom: w.map ? w.map.getZoom() : null
      };
    })()`,
  });
  console.log(JSON.stringify(info.result.value, null, 2));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/TECHNO/MASARI/.tmp/route-debug.png', Buffer.from(shot.data, 'base64'));

  ws.close();
  await request('GET', `/json/close/${created.id}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
