const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');

(async () => {
  const keepAlive = setInterval(() => {}, 1000);
  const port = 10000 + process.pid % 30000;
  const timeout = setTimeout(() => { console.error('Photo browser check timed out'); process.exit(1); }, 150000);
  const browser = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${port}`,
    `--user-data-dir=${path.join(os.tmpdir(), 'boundary-photo-check-' + Date.now())}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });
  let ws;
  try {
    let pages;
    for (let n = 0; n < 60; n++) {
      try { pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (pages.some(p => p.type === 'page')) break; } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    assert.ok(pages, 'Headless Chrome started');
    ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0; const pending = new Map(); const errors = [];
    ws.onmessage = event => {
      const message = JSON.parse(event.data);
      if (message.id) { const p = pending.get(message.id); pending.delete(message.id); message.error ? p.reject(message.error) : p.resolve(message.result); }
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    };
    const call = (method, params = {}) => new Promise((resolve, reject) => { const key = ++id; pending.set(key, { resolve, reject }); ws.send(JSON.stringify({ id: key, method, params })); });
    const evaluate = async expression => {
      const response = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      assert.ok(!response.exceptionDetails, JSON.stringify(response.exceptionDetails));
      return response.result.value;
    };
    const waitFor = async expression => {
      for (let n = 0; n < 180; n++) { if (await evaluate(`Boolean(${expression})`)) return; await new Promise(resolve => setTimeout(resolve, 350)); }
      console.error(await evaluate(`JSON.stringify({url:location.href,text:document.body.innerText.slice(-1200),images:[...document.images].map(i=>({alt:i.alt,label:i.getAttribute('aria-label'),width:i.naturalWidth})),hasPhoto:!!JSON.parse(localStorage.getItem('boundary:data:v1')).players[0].photoUri})`));
      throw new Error(`Timed out: ${expression}`);
    };
    await call('Page.enable'); await call('Runtime.enable'); await call('DOM.enable');
    await call('Emulation.setDeviceMetricsOverride', { width: 430, height: 950, deviceScaleFactor: 1, mobile: false });
    const data = JSON.parse(fs.readFileSync('demo-data/boundary-demo-game-data.json', 'utf8')).data;
    const player = data.players[0];
    const photoSelector = JSON.stringify(`[aria-label="Change ${player.name}'s photo"]`);
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `if(!localStorage.getItem('photo-test-seeded')){localStorage.setItem('boundary:data:v1',${JSON.stringify(JSON.stringify(data))});localStorage.setItem('photo-test-seeded','true')}` });
    const base = process.env.BOUNDARY_TEST_URL || 'http://localhost:8081';
    await call('Page.navigate', { url: `${base}/player/${player.id}` });
    await waitFor(`document.querySelector(${photoSelector})`);
    console.log('Profile loaded');
    await evaluate(`document.querySelector(${photoSelector}).click()`);
    await waitFor(`document.querySelector('[aria-label="Upload photo"]')`);
    console.log('Photo editor opened');
    await evaluate(`document.querySelector('[aria-label="Upload photo"]').click()`);
    await waitFor(`document.querySelector('input[type=file]')`);
    const document = await call('DOM.getDocument');
    const fileNode = await call('DOM.querySelector', { nodeId: document.root.nodeId, selector: 'input[type=file]' });
    await call('DOM.setFileInputFiles', { nodeId: fileNode.nodeId, files: [path.resolve('assets/images/icon.png')] });
    await waitFor(`JSON.parse(localStorage.getItem('boundary:data:v1')).players[0].photoUri?.startsWith('data:image/jpeg;base64,')`);
    console.log('Photo uploaded and persisted');
    await waitFor(`document.querySelector('[aria-label="Remove photo"]')`);
    const uri = await evaluate(`JSON.parse(localStorage.getItem('boundary:data:v1')).players[0].photoUri`);
    assert.ok(uri.length < 300000, 'Photo is compressed');
    await call('Page.reload');
    const loadedPhoto = `[...document.images].find(image => image.src === ${JSON.stringify(uri)} && image.complete)`;
    await waitFor(loadedPhoto);
    assert.equal(await evaluate(`(${loadedPhoto}).naturalWidth`), 384);
    await call('Page.navigate', { url: `${base}/team/${player.teamId}` });
    await waitFor(loadedPhoto);
    await call('Page.navigate', { url: `${base}/player/${player.id}` });
    await waitFor(`document.querySelector(${photoSelector})`);
    await evaluate(`document.querySelector(${photoSelector}).click()`);
    await waitFor(`document.querySelector('[aria-label="Remove photo"]')`);
    await evaluate(`document.querySelector('[aria-label="Remove photo"]').click()`);
    await waitFor(`!JSON.parse(localStorage.getItem('boundary:data:v1')).players[0].photoUri`);
    assert.deepEqual(errors, [], 'No JavaScript exceptions');
    console.log('Real browser photo upload, JPEG resize, reload persistence, squad display, and removal passed.');
    await call('Browser.close');
  } finally { clearInterval(keepAlive); clearTimeout(timeout); if (ws) ws.close(); browser.kill(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
