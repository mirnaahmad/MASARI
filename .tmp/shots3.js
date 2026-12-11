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
  const errors = [];

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(
        message.params.exceptionDetails.exception?.description ||
          message.params.exceptionDetails.text,
      );
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map((a) => a.value ?? a.description).join(' '));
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
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send('Emulation.setGeolocationOverride', {
    latitude: 34.7322,
    longitude: 36.7164,
    accuracy: 30,
  });
  await send('Browser.grantPermissions', {
    origin: 'http://localhost:8082',
    permissions: ['geolocation'],
  });

  const pages = [
    ['login', '/auth/login'],
    ['signup', '/auth/signup'],
    ['location', '/location'],
    ['home2', '/home'],
    ['route2', '/route/r12'],
  ];

  for (const [name, path] of pages) {
    errors.length = 0;
    await send('Page.navigate', { url: `http://localhost:8082${path}` });
    await new Promise((r) => setTimeout(r, name === 'route2' || name === 'location' ? 10000 : 5000));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      `C:/Users/TECHNO/MASARI/.tmp/${name}.png`,
      Buffer.from(shot.data, 'base64'),
    );

    const measure = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        vw: window.innerWidth,
        scrollW: document.documentElement.scrollWidth,
        scrollH: document.documentElement.scrollHeight
      })`,
    });

    console.log(
      JSON.stringify({ name, ...measure.result.value, errors: errors.slice(0, 4) }),
    );
  }

  ws.close();
  await request('GET', `/json/close/${created.id}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
