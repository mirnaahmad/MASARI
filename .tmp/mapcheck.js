const fs = require('fs');
const http = require('http');

const PORT = 9223;

function request(method, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: PORT, path, method }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
    req.end();
  });
}

async function waitForEndpoint() {
  for (let i = 0; i < 60; i += 1) {
    try {
      await request('GET', '/json/version');
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error('CDP not reachable');
}

async function main() {
  await waitForEndpoint();
  const created = JSON.parse(await request('PUT', '/json/new?about:blank'));
  const ws = new WebSocket(created.webSocketDebuggerUrl);

  let nextId = 0;
  const pending = new Map();
  const tileRequests = [];
  const failed = [];

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Network.requestWillBeSent') {
      const url = message.params.request.url;
      if (url.includes('tile.openstreetmap.org')) tileRequests.push(url);
    }
    if (message.method === 'Network.loadingFailed') {
      failed.push(message.params.errorText);
    }
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await new Promise((resolve) => (ws.onopen = resolve));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });

  await send('Page.navigate', { url: 'http://localhost:8082/route/r12' });
  await new Promise((r) => setTimeout(r, 12000));

  const probe = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const iframe = document.querySelector('iframe');
      if (!iframe) return { iframe: false };
      let doc;
      try { doc = iframe.contentDocument; } catch (e) { return { iframe: true, crossOrigin: true }; }
      if (!doc) return { iframe: true, doc: false };
      const tiles = [...doc.querySelectorAll('img.leaflet-tile')];
      return {
        iframe: true,
        hasMap: !!doc.getElementById('map'),
        tileCount: tiles.length,
        loaded: tiles.filter((t) => t.complete && t.naturalWidth > 0).length,
        sampleSrc: tiles[0]?.src ?? null,
        paneTransform: doc.querySelector('.leaflet-map-pane')?.style.transform ?? null,
      };
    })()`,
  });

  console.log(JSON.stringify({ probe: probe.result.value, tileRequests: tileRequests.length, failed: [...new Set(failed)].slice(0, 5) }, null, 2));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/TECHNO/MASARI/.tmp/route-tiles.png', Buffer.from(shot.data, 'base64'));

  ws.close();
  await request('GET', `/json/close/${created.id}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
