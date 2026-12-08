// Real-page test (Chromium + playwright): (1) a key press / release sends no parameter re-send to the worklet, (2) no control can hold a value outside the core's range,
// (3) the LCD cycling never lands on chorus x0 / x3, (4) the MIDI panel's pitch-bend range reaches the core (#40) and the export.
// usage: NODE_PATH=$(npm root -g) node core/tests/test_panel_sync.mjs
import {createRequire} from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import http from 'node:http'; import {fileURLToPath} from 'node:url';
const {chromium} = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown', '.txt': 'text/plain'};
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); r.end(d); } }); });
await new Promise(r => srv.listen(0, r));
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const b = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']}); const pg = await b.newPage(); const errs = [];
pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
await pg.waitForFunction(() => document.getElementById('pidx').textContent === '001/032', null, {timeout: 30000});
await pg.evaluate(() => window.ELITA.engine.start()); await pg.waitForTimeout(500);
const spy = () => pg.evaluate(() => { const p = window.ELITA.engine.core.node.port, o = p.postMessage.bind(p); window.__ev = []; p.postMessage = (m, ...r) => { (m.a || []).forEach(e => window.__ev.push(e)); return o(m, ...r); }; });
await spy();
// (1)
await pg.evaluate(() => document.body.focus()); await pg.keyboard.down('KeyA'); await pg.waitForTimeout(80); await pg.keyboard.up('KeyA'); await pg.waitForTimeout(80);
await pg.evaluate(() => window.ELITA.midi.send([0x90, 60, 100])); await pg.evaluate(() => window.ELITA.midi.send([0x80, 60, 0])); await pg.waitForTimeout(80);
const ev = await pg.evaluate(() => window.__ev.map(e => e.k));
ok(ev.filter(k => k === 'p').length === 0 && ev.filter(k => k === 'on').length === 2 && ev.filter(k => k === 'off').length === 2, 'key / MIDI notes send only on / off (events: ' + ev.join(',') + ')');
// (2) every parameter: far out of range both ways lands inside the core's range
const bad = await pg.evaluate(() => { const E = window.ELITA, out = []; Object.keys(E.params).filter(k => k !== 'vol').forEach(k => { const d = E.params[k], c = E.coreRange[k]; E.setValue(+k, 99999); const hi = E.params[k]; E.setValue(+k, -99999); const lo = E.params[k]; E.setValue(+k, d); if (hi > c[1] || lo < c[0]) out.push('#' + k + ' ' + lo + '..' + hi + ' core ' + c); }); return out; });
ok(!bad.length, 'no panel control accepts a value outside the core range' + (bad.length ? ': ' + bad.join('; ') : ''));
const r2 = await pg.evaluate(() => { const E = window.ELITA; const q = (n, v) => { const row = [...document.querySelectorAll('#plist .r')].find(r => r.querySelector('.no').textContent === '#' + n), i = row.querySelector('input'); i.focus(); i.value = v; i.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true})); i.blur(); };
  q(1, '0'); q(41, '0'); q(93, '1'); q(85, '100'); q(35, '100'); const lines = E.exportSy1('t').split('\r\n'), val = n => +(lines.find(l => l.startsWith(n + ',')) || '').split(',')[1];
  return {p: [1, 41, 93, 85, 35].map(n => E.params[n]), exp: [1, 41, 93, 85, 35].map(val)}; });
ok(JSON.stringify(r2.p) === '[1,1,2,48,19]' && JSON.stringify(r2.exp) === '[1,1,2,48,19]', 'typed 0 / 0 / 1 / 100 / 100 into #1 #41 #93 #85 #35 -> ' + JSON.stringify(r2.p) + ', exported ' + JSON.stringify(r2.exp));
const knobs = await pg.evaluate(() => ['35', '85'].map(n => { const w = document.querySelector('.w[data-no="' + n + '"]'); const E = window.ELITA; E.setValue(+n, 5); w.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, shiftKey: true, bubbles: true, cancelable: true})); w.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, shiftKey: true, bubbles: true, cancelable: true})); w.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, shiftKey: true, bubbles: true, cancelable: true})); w.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, shiftKey: true, bubbles: true, cancelable: true})); w.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, shiftKey: true, bubbles: true, cancelable: true})); w.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, shiftKey: true, bubbles: true, cancelable: true})); return E.params[n]; }));
ok(knobs[0] === 19 && knobs[1] === 48, 'knob wheel stops at the core maximum (delay time ' + knobs[0] + ', unison pitch ' + knobs[1] + ')');
// (3)
const seen = await pg.evaluate(() => { const E = window.ELITA, b = [...document.querySelectorAll('#chrous-flanger .lcd')][0], s = new Set(); for (let i = 0; i < 12; i++) { b.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true})); s.add(E.params[64]); } for (let i = 0; i < 12; i++) { b.dispatchEvent(new WheelEvent('wheel', {deltaY: -1, bubbles: true, cancelable: true})); s.add(E.params[64]); } return [...s].sort(); });
ok(JSON.stringify(seen) === '[1,2,4]', 'chorus type cycles through x1 x2 x4 only (' + JSON.stringify(seen) + ')');
// (4)
await spy();
const r4 = await pg.evaluate(async () => { const E = window.ELITA; E.loadSy1(await (await fetch('patches/01_glass_needle.sy1')).text()); window.__ev.length = 0; E.midi.open(); await new Promise(r => setTimeout(r, 200));
  const btn = [...document.querySelectorAll('.midipanel .mrow')].find(r => /pitch-bend/.test(r.textContent)); const bs = btn.querySelectorAll('button'); const before = E.extra[40];
  bs[1].click(); await new Promise(r => setTimeout(r, 50)); const up = E.extra[40]; const sent = window.__ev.filter(e => e.k === 'p' && e.i === 40).map(e => e.v); const exp = E.exportSy1('t').split('\r\n').find(l => l.startsWith('40,'));
  return {before, up, sent, exp, state: E.midi.state().bend}; });
ok(r4.up > r4.before && r4.sent.includes(r4.up) && r4.exp === '40,' + r4.up && r4.state === r4.up, 'MIDI panel pitch-bend range: ' + r4.before + ' -> ' + r4.up + ', sent to the core ' + JSON.stringify(r4.sent) + ', exported "' + r4.exp + '"');
// (5) Settings: Patch Parameters position
const side = async () => pg.evaluate(() => { const l = document.getElementById('plist').getBoundingClientRect(), m = document.getElementById('elita1').getBoundingClientRect(); return {left: l.right <= m.left + 1, right: l.left >= m.right - 1}; });
const s0 = await side(); ok(s0.right, 'default: Patch Parameters is on the right');
await pg.click('#pset'); await pg.click('#setside button[data-ps="l"]'); const s1 = await side(); ok(s1.left, 'Settings > Left puts it on the left');
await pg.reload(); await pg.waitForFunction(() => document.getElementById('pidx').textContent === '001/032', null, {timeout: 30000});
const s2 = await side(); ok(s2.left, 'the choice survives a reload');
await pg.click('#pset'); await pg.click('#setside button[data-ps="r"]'); const s3 = await side(); ok(s3.right, 'Settings > Right puts it back'); await pg.click('#setclose');
// (6) Below, and the narrow-screen start state
await pg.click('#pset'); await pg.click('#setside button[data-ps="b"]'); await pg.click('#setclose');
const bl = await pg.evaluate(() => { const l = document.getElementById('plist').getBoundingClientRect(), m = document.getElementById('elita1').getBoundingClientRect(); return {under: l.top >= m.bottom - 1, sameW: Math.abs(l.width - m.width) < 2, leftAligned: Math.abs(l.left - m.left) < 2}; });
ok(bl.under && bl.sameW && bl.leftAligned, 'Settings > Below puts the list under the main panel at the same width ' + JSON.stringify(bl));
await pg.click('#pcol'); const bf = await pg.evaluate(() => { const r = document.getElementById('plist').getBoundingClientRect(); return {w: Math.round(r.width), h: Math.round(r.height)}; });
ok(bf.w > 900 && bf.h < 40, 'folded below: a slim horizontal bar ' + JSON.stringify(bf)); await pg.click('#pexpd');
await pg.click('#pset'); await pg.click('#setside button[data-ps="r"]'); await pg.click('#setclose');
const wide = await pg.evaluate(() => document.getElementById('plist').classList.contains('col')); ok(!wide, 'wide screen (1280): the list starts open');
const open2 = async (ctxOpts, pre) => { const c = await b.newContext(ctxOpts); const q = await c.newPage(); if (pre) await q.addInitScript(pre); await q.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await q.waitForFunction(() => document.getElementById('pidx').textContent === '001/032', null, {timeout: 30000}); const col = await q.evaluate(() => document.getElementById('plist').classList.contains('col')); await c.close(); return col; };
ok(await open2({viewport: {width: 820, height: 1000}}) === true, 'narrow screen (820), default: the list starts folded');
ok(await open2({viewport: {width: 820, height: 1000}}, () => localStorage.setItem('elita.foldNarrow', '0')) === false, 'narrow screen with "Start open": the list starts open');
// (7) value boxes: drag without taking focus, wheel
await pg.evaluate(() => window.ELITA.engine.start()); await spy();   // the page was reloaded in (5): audio and the spy start again
const box43 = async () => { const h = await pg.evaluateHandle(() => [...document.querySelectorAll('#plist .r')].find(r => r.querySelector('.no').textContent === '#43').querySelector('input')); await h.scrollIntoViewIfNeeded(); return h; };
const val43 = () => pg.evaluate(() => window.ELITA.params[43]);
const evs = () => pg.evaluate(() => window.__ev.filter(e => e.k === 'on').length);
await pg.evaluate(() => { document.activeElement && document.activeElement.blur(); window.ELITA.setValue(43, 64); window.__ev.length = 0; });
let bb = await (await box43()).boundingBox(); const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.mouse.move(cx + 40, cy, {steps: 6});
await pg.keyboard.down('KeyA'); await pg.waitForTimeout(80); const playedDuring = await evs(); await pg.keyboard.up('KeyA'); await pg.mouse.up(); await pg.waitForTimeout(50);
const afterDrag = await pg.evaluate(() => ({tag: document.activeElement.tagName, v: window.ELITA.params[43]}));
ok(afterDrag.v > 64 && afterDrag.tag !== 'INPUT', 'default (Click only): dragging a value box changes it (' + afterDrag.v + ') and takes no focus (' + afterDrag.tag + ')');
ok(playedDuring >= 1, 'a PC key pressed while the mouse button is held on a value box still plays');
await pg.evaluate(() => window.__ev.length = 0); await pg.keyboard.down('KeyS'); await pg.waitForTimeout(60); await pg.keyboard.up('KeyS'); ok(await evs() >= 1, 'and still plays after the drag');
await pg.mouse.click(cx, cy); const clicked = await pg.evaluate(() => ({tag: document.activeElement.tagName, sel: document.activeElement.selectionEnd - document.activeElement.selectionStart > 0}));
ok(clicked.tag === 'INPUT' && clicked.sel, 'a click without movement focuses the box and selects its number for typing');
await pg.evaluate(() => window.__ev.length = 0); await pg.keyboard.down('KeyA'); await pg.waitForTimeout(60); await pg.keyboard.up('KeyA'); ok(await evs() === 0, 'while typing in the box the PC keys do not play (as before)');
await pg.keyboard.press('Escape'); await pg.evaluate(() => document.activeElement.blur());
await pg.evaluate(() => window.ELITA.setValue(43, 64)); await pg.evaluate(() => window.ELITA.setDragFocus('always'));
bb = await (await box43()).boundingBox(); await pg.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await pg.mouse.down(); await pg.mouse.move(bb.x + bb.width / 2 + 40, bb.y + bb.height / 2, {steps: 6}); await pg.mouse.up();
ok((await pg.evaluate(() => document.activeElement.tagName)) === 'INPUT', 'Settings > Always: the box takes focus when dragged (earlier behaviour)');
await pg.evaluate(() => { document.activeElement.blur(); window.ELITA.setDragFocus('click'); window.ELITA.setValue(43, 64); });
const aim = async () => { const q = await (await box43()).boundingBox(); await pg.mouse.move(q.x + q.width / 2, q.y + q.height / 2); };   // an Off wheel scrolls the list, so aim again each time
await aim(); await pg.mouse.wheel(0, -100); await pg.waitForTimeout(50); const w0 = await val43();
await pg.evaluate(() => window.ELITA.setWheelEdit(true)); await aim(); await pg.mouse.wheel(0, -100); await pg.waitForTimeout(50); const w1 = await val43();
await aim(); await pg.mouse.wheel(0, 100); await pg.waitForTimeout(50); const w2 = await val43(); await aim(); await pg.keyboard.down('Shift'); await pg.mouse.wheel(0, -100); await pg.keyboard.up('Shift'); await pg.waitForTimeout(50); const w3 = await val43();
ok(w0 === 64 && w1 === 65 && w2 === 64 && w3 === 72, 'wheel: Off = no change (' + w0 + '); On: up +1 (' + w1 + '), down -1 (' + w2 + '), Shift+up +8 (' + w3 + ')');
await pg.evaluate(() => { window.ELITA.setWheelEdit(false); window.ELITA.setValue(43, 62); });
// the new Settings buttons
await pg.click('#pset'); await pg.click('#setvf button[data-vf="always"]'); const g1 = await pg.evaluate(() => window.ELITA.dragFocus); await pg.click('#setvf button[data-vf="click"]'); await pg.click('#setwh button[data-wh="1"]'); const g2 = await pg.evaluate(() => [window.ELITA.dragFocus, window.ELITA.wheelEdit]); await pg.click('#setwh button[data-wh="0"]'); await pg.click('#setclose');
ok(g1 === 'always' && g2[0] === 'click' && g2[1] === true, 'Settings buttons set Value box focus and Mouse wheel on values');
ok(!errs.length, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
await b.close(); srv.close(); console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);
