// v0.6.0 (no fallback engine): when the sound engine cannot run, the page must say so in the console and in Settings, and must not crash.
//  (1) a Wasm file that compiles but cannot run  (2) a browser without AudioWorklet.
// Run: NODE_PATH=$(npm root -g) node core/tests/test_oxo_nosound.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown', '.txt': 'text/plain', '.sy1': 'text/plain'};
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u.endsWith('oxo_core.wasm')) { r.writeHead(200, {'content-type': 'application/wasm'}); r.end(Buffer.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])); return; }   // a valid but empty module: it compiles, and then fails inside the worklet (no ec_init)
  const f = path.join(root, u.replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); r.end(d); } });
});
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']});
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
async function run(label, init) {
  const pg = await b.newPage(); const errs = [], pageErr = [];
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', e => pageErr.push(e.message));
  if (init) await pg.addInitScript(init);
  await pg.goto(url); await pg.waitForTimeout(1500);
  await pg.mouse.click(200, 200);                                   // the first touch starts the audio engine
  await pg.waitForFunction(() => window.ELITA && window.ELITA.engineStatus && !window.ELITA.engineStatus.ok, null, {timeout: 20000}).catch(() => {});
  const st = await pg.evaluate(() => window.ELITA && window.ELITA.engineStatus);
  ok(st && st.ok === false && st.reason, label + ': engineStatus says why (' + JSON.stringify(st && st.reason) + ')');
  ok(errs.some(e => /\[ELITA\] No sound/.test(e)), label + ': console.error "[ELITA] No sound: ..."');
  ok(!pageErr.length, label + ': no uncaught page errors ' + JSON.stringify(pageErr));
  ok(await pg.evaluate(() => { document.getElementById('pset').click(); const t = document.getElementById('setengine').textContent; document.getElementById('setclose').click(); return /^No sound/.test(t); }), label + ': Settings shows "No sound: ..."');
  ok(await pg.evaluate(() => typeof window.Tone === 'undefined'), label + ': there is no Tone.js');
  await pg.close();
}
await run('empty Wasm module', null);
await run('no AudioWorklet', () => { delete window.AudioWorkletNode; });
await b.close(); srv.close(); console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);
