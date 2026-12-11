const fs = require('fs');
const http = require('http');

const PORT = 9223;
const BASE = `http://127.0.0.1:${PORT}`;

function request(method, path) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: '127.0.0.1', port: PORT, path, method },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve(data));
      },
    );
    req.on('error', reject);
    req.end();
  });
}

async function waitForEndpoint() {
  for (let i = 0; i < 50; i += 1) {
    try {
      await request('GET', '/json/version');
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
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

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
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

  const results = {};

  for (const [name, path] of [
    ['onboarding', '/onboarding'],
    ['home', '/home'],
    ['route', '/route/r12'],
  ]) {
    await send('Page.navigate', { url: `http://localhost:8082${path}` });
    await new Promise((r) => setTimeout(r, 4500));

    const measure = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const vw = window.innerWidth;
        const nodes = [...document.querySelectorAll('*')];
        const overflow = nodes
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              tag: el.tagName,
              cls: String(el.className || '').slice(0, 40),
              text: (el.textContent || '').trim().slice(0, 24),
              x: Math.round(r.x),
              w: Math.round(r.width),
              right: Math.round(r.right),
            };
          })
          .filter((e) => e.right > vw + 0.5 || e.x < -0.5)
          .slice(0, 12);
        return { vw, scrollW: document.documentElement.scrollWidth, overflow };
      })()`,
    });
    results[name] = measure.result.value;

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      `C:/Users/TECHNO/MASARI/.tmp/${name}-mobile.png`,
      Buffer.from(shot.data, 'base64'),
    );
  }

  console.log(JSON.stringify(results, null, 2));
  ws.close();
  await request('GET', `/json/close/${created.id}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
