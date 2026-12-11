const fs = require('fs');
const http = require('http');

const PORT = 9223;
const BASE = process.env.BASE_URL || 'http://localhost:8083';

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
  const errors = [];

  ws.onmessage = (event) => {
    const m = JSON.parse(event.data);
    if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    }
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

  const pages = [
    ['login', '/auth/login'],
    ['signup', '/auth/signup'],
    ['location', '/location'],
    ['home', '/home'],
    ['route', '/route/r12'],
    ['trip', '/trip/r12'],
    ['tickets', '/tickets'],
    ['account', '/account'],
  ];

  for (const [name, path] of pages) {
    errors.length = 0;
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Emulation.setGeolocationOverride', { latitude: 34.7322, longitude: 36.7164, accuracy: 30 });
    await send('Browser.grantPermissions', { origin: BASE, permissions: ['geolocation'] });
    await send('Page.navigate', { url: `${BASE}${path}` });
    await new Promise((r) => setTimeout(r, name === 'login' || name === 'signup' ? 4000 : 9000));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`C:/Users/TECHNO/MASARI/.tmp/${name}.png`, Buffer.from(shot.data, 'base64'));

    const info = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ vw: window.innerWidth, scrollW: document.documentElement.scrollWidth, text: document.body.innerText.slice(0, 50) })`,
    });
    console.log(JSON.stringify({ name, ...info.result.value, errors: errors.slice(0, 2) }));
  }

  ws.close();
  await request('GET', `/json/close/${created.id}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
