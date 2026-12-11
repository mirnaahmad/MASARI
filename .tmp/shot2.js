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
  const consoleErrors = [];
  const failedRequests = [];

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);

    if (message.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(
        message.params.exceptionDetails.exception?.description ||
          message.params.exceptionDetails.text,
      );
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(message.params.args.map((a) => a.value ?? a.description).join(' '));
    }
    if (message.method === 'Network.loadingFailed') {
      failedRequests.push(message.params.errorText);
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

  const pages = [
    ['search', '/search'],
    ['trip', '/trip/r12'],
    ['tickets', '/tickets'],
    ['account', '/account'],
  ];

  for (const [name, path] of pages) {
    consoleErrors.length = 0;
    failedRequests.length = 0;

    await send('Page.navigate', { url: `http://localhost:8082${path}` });
    await new Promise((r) => setTimeout(r, 6000));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      `C:/Users/TECHNO/MASARI/.tmp/${name}-mobile.png`,
      Buffer.from(shot.data, 'base64'),
    );

    console.log(
      JSON.stringify({
        name,
        errors: consoleErrors.slice(0, 5),
        failed: [...new Set(failedRequests)].slice(0, 5),
      }),
    );
  }

  ws.close();
  await request('GET', `/json/close/${created.id}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
