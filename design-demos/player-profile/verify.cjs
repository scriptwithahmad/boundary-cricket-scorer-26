const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const keepAlive = setInterval(() => {}, 1000);
  const timeout = setTimeout(() => { console.error('Browser verification timed out'); process.exit(1); }, 45000);
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=9338', `--user-data-dir=${path.join(__dirname, '.browser-preview')}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });
  let ws;
  try {
    let pages;
    for (let n = 0; n < 60; n++) {
      try { pages = await (await fetch('http://127.0.0.1:9338/json')).json(); if (pages.some(p => p.type === 'page')) break; } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    assert.ok(pages, 'Headless browser started');
    ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve,reject) => { ws.onopen=resolve;ws.onerror=reject; });
    let id = 0; const pending = new Map(), errors=[];
    ws.onmessage = event => { const message=JSON.parse(event.data); if(message.id){const p=pending.get(message.id);pending.delete(message.id);message.error?p.reject(message.error):p.resolve(message.result);}if(message.method==='Runtime.exceptionThrown')errors.push(message.params); };
    const call = (method, params={}) => new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
    const evaluate = async expression => {const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});assert.ok(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
    await call('Page.enable');await call('Runtime.enable');
    async function navigate(file,width,height){await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url:pathToFileURL(path.join(__dirname,file)).href});await new Promise(resolve=>setTimeout(resolve,500));await evaluate('document.fonts.ready.then(()=>true)');}
    for(const file of ['01-scorebook.html','02-field-analysis.html','03-player-card.html']){
      await navigate(file,430,1120);
      assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'),true,`${file}: no horizontal overflow`);
      await evaluate(`document.querySelector('[data-tab="bowling"]').click()`);
      assert.equal(await evaluate(`!document.querySelector('[data-panel="bowling"]').classList.contains('hidden')`),true);
      await evaluate(`document.querySelector('[data-tab="fielding"]').click()`);
      assert.equal(await evaluate(`!document.querySelector('[data-panel="fielding"]').classList.contains('hidden')`),true);
      await evaluate(`document.querySelector('[data-tab="batting"]').click();document.querySelector('[data-shot="6"]').click()`);
      assert.equal(await evaluate(`[...document.querySelectorAll('[data-run]')].filter(el=>el.style.display!=='none').length`),3);
      await evaluate(`document.querySelector('[data-shot="4"]').click()`);
      assert.equal(await evaluate(`[...document.querySelectorAll('[data-run]')].filter(el=>el.style.display!=='none').length`),5);
      await evaluate(`document.querySelector('[data-shot="all"]').click()`);
      const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(path.join(__dirname,file.replace('.html','.png')),Buffer.from(shot.data,'base64'));
      console.log(`${file}: tabs, shot filters, overflow, screenshot passed`);
    }
    await navigate('index.html',1440,1480);
    const board=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(path.join(__dirname,'comparison.png'),Buffer.from(board.data,'base64'));
    assert.equal(errors.length,0,'No browser JavaScript errors');
    console.log('Comparison screenshot captured. No browser errors.');
    await call('Browser.close');
  } finally { clearInterval(keepAlive);clearTimeout(timeout);if(ws)ws.close();chrome.kill(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
