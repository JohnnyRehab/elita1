// Real-page test of v0.6.51 (needs Chromium + playwright): the page boots the Oxo core (no Tone.js), a patch loads through Oxo's parser, notes sound, Settings has no sound options.
// usage: node core/tests/test_oxo_page.mjs
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown'};
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); r.end(d); } }); });
await new Promise(res => srv.listen(0, res)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const b = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']}); const pg = await b.newPage();
const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto(url); await pg.waitForFunction(() => window.ELITA && window.ELITA.engine && window.ELITA.sy1Parse, null, {timeout: 20000}).catch(() => {});
ok(await pg.evaluate(() => window.ELITA_BOOT.active) === 'core' && !(await pg.evaluate(() => window.ELITA_BOOT.unsupported)), 'boots the core engine');
ok(await pg.evaluate(() => typeof window.Tone === 'undefined'), 'Tone.js is not loaded');
await pg.waitForFunction(() => !!window.ELITA.sy1Parse(' \n'), null, {timeout: 10000}).catch(() => {});
await pg.waitForFunction(() => document.getElementById('pidx').textContent === '001/032', null, {timeout: 20000}).catch(() => {});
ok(await pg.evaluate(() => document.getElementById('pidx').textContent) === '001/032' && await pg.evaluate(() => document.getElementById('pname').textContent) === 'Glass Needle', 'built-in bank: 001 Glass Needle is selected at start (32 patches)');
const sy1 = fs.readFileSync(path.join(root, 'core/tests/patches/elita_test_fm.sy1'), 'utf8');
const res = await pg.evaluate(t => { const r = window.ELITA.loadSy1(t); return {r, p41: window.ELITA.params[41], p46: window.ELITA.params[46], extra: Object.keys(window.ELITA.extra || {}).length}; }, sy1);
console.log('     loaded:', JSON.stringify(res));
ok(res.r.applied > 60 && res.extra > 0, 'patch loaded through the parser (' + res.r.applied + ' panel values, ' + res.extra + ' hidden)');
await pg.evaluate(() => window.ELITA.engine.start()); await pg.waitForTimeout(500);
await pg.evaluate(() => { const E = window.ELITA.engine; E.noteOn(48, 0.9); E.noteOn(55, 0.9); E.noteOn(64, 0.9); });
await pg.waitForTimeout(1200);
const lv = await pg.evaluate(() => window.ELITA.engine.levels());
ok(lv && lv.l > 0.01 && lv.m !== 0, 'sound out: peak L ' + (lv && lv.l.toFixed(3)) + ', voice mask ' + (lv && lv.m));
await pg.evaluate(() => window.ELITA.engine.allOff()); await pg.waitForTimeout(3500);
const lv2 = await pg.evaluate(() => window.ELITA.engine.levels());
ok(lv2 && lv2.m === 0, 'all notes off -> no voice sounding');
await pg.click('#pset').catch(() => {}); await pg.waitForTimeout(200);
const txt = await pg.evaluate(() => (document.getElementById('setdlg') || {}).innerText || '');
ok(/Oxo Synth2 core/.test(txt) && !/Voice limits|Filter engine|DSP flavor/.test(txt), 'Settings: no sound options, shows the Oxo engine note');
// built-in bank: listed at start (not loaded), the arrow keys step through it, a patch from it loads
await pg.keyboard.press('Escape'); await pg.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); document.body.focus(); });
await pg.keyboard.press('ArrowUp'); await pg.waitForTimeout(400);
ok(await pg.evaluate(() => document.getElementById('pname').textContent) === 'Soft Square Lead' && await pg.evaluate(() => document.getElementById('pidx').textContent) === '002/032', 'arrow up loads patch 002 (Soft Square Lead)');
await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(400);
ok(await pg.evaluate(() => document.getElementById('pidx').textContent) === '032/032', 'arrow down twice wraps to 032');
await pg.evaluate(() => window.ELITA.engine.noteOn(60, 0.9)); await pg.waitForTimeout(800);
const lv3 = await pg.evaluate(() => window.ELITA.engine.levels()); await pg.evaluate(() => window.ELITA.engine.allOff());
ok(lv3 && lv3.l > 0.01, 'a built-in patch sounds in the page (peak L ' + (lv3 && lv3.l.toFixed(3)) + ')');
// drag-to-edit on the Patch Parameters value boxes
{
  const drag = async (no, dx, dy, shift) => {
    const bb = await (await pg.$('#plist .r:has(.no:text-is("#' + no + '")) input.vi')).boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
    if (shift) await pg.keyboard.down('Shift');
    await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dx / 2, y + dy / 2, {steps: 4}); await pg.mouse.move(x + dx, y + dy, {steps: 4}); await pg.mouse.up();
    if (shift) await pg.keyboard.up('Shift'); await pg.waitForTimeout(100);
  };
  const val = no => pg.evaluate(n => +window.ELITA.params[n], no);
  await pg.evaluate(() => { window.ELITA.setValue(5, 50); }); 
  ok(await pg.evaluate(() => window.ELITA.dragMode) === 'h', 'drag mode defaults to left/right');
  await drag(5, 25, 0); ok(await val(5) === 60, 'drag right 25px: #5 50 -> ' + await val(5) + ' (expect 60)');
  await drag(5, -25, 0); ok(await val(5) === 50, 'drag left 25px: back to ' + await val(5));
  await drag(5, 0, -60); ok(await val(5) === 50, 'horizontal mode ignores vertical drag (' + await val(5) + ')');
  await pg.evaluate(() => window.ELITA.setValue(5, 120)); await drag(5, 40, 0); ok(await val(5) === 127, 'drag is clamped at the maximum (' + await val(5) + ')');
  await drag(5, 0, 0); ok(await val(5) === 127, 'a plain click does not change the value');
  await pg.evaluate(() => window.ELITA.setDragMode('v')); await pg.evaluate(() => window.ELITA.setValue(5, 50));
  await drag(5, 0, -25); ok(await val(5) === 60, 'up/down mode: drag up 25px -> ' + await val(5) + ' (expect 60)');
  await drag(5, 40, 0); ok(await val(5) === 60, 'up/down mode ignores horizontal drag');
  await pg.evaluate(() => window.ELITA.setDragMode('off')); await drag(5, 0, -50); ok(await val(5) === 60, 'off: no change');
  ok(await pg.evaluate(() => window.ELITA.dragMode) === 'off' && await pg.evaluate(() => localStorage.getItem('elita.dragMode')) === 'off', 'mode is remembered');
  await pg.evaluate(() => window.ELITA.setDragMode('h')); await pg.evaluate(() => window.ELITA.setValue(0, 1)); await drag(0, 14, 0); ok(await val(0) === 2, 'few-step parameter (wave): 14px = 1 step (' + await val(0) + ')');
  await pg.click('#pset'); await pg.click('#setdrag button[data-dm="v"]'); ok(await pg.evaluate(() => window.ELITA.dragMode) === 'v' && /Value drag/.test(await pg.evaluate(() => document.getElementById('setdlg').innerText)), 'Settings: Value drag buttons switch the mode');
  await pg.keyboard.press('Escape'); await pg.evaluate(() => window.ELITA.setDragMode('h'));
}
// built-in SVG knobs (NexusUI is gone): drag, wheel, double-click, registration
{
  const val = no => pg.evaluate(n => +window.ELITA.params[n], no);
  ok(await pg.evaluate(() => typeof window.Nexus === 'undefined'), 'NexusUI is not loaded');
  const nk = await pg.evaluate(() => document.querySelectorAll('.w[data-no] svg').length); ok(nk > 40, 'knobs drawn (' + nk + ')');
  await pg.evaluate(() => window.ELITA.setValue(5, 60));
  const bb = await (await pg.$('.w[data-no="5"] svg')).boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x, y - 4, {steps: 2}); await pg.mouse.move(x, y - 9, {steps: 3}); await pg.mouse.up(); await pg.waitForTimeout(80);
  ok(await val(5) === 98, 'drag 9px up from 60 -> ' + await val(5) + ' (expect 98: the whole range = one knob height)');
  await pg.evaluate(() => window.ELITA.setValue(5, 60)); await pg.hover('.w[data-no="5"]'); await pg.mouse.wheel(0, -100); await pg.waitForTimeout(80); const wv = await val(5);
  await pg.dblclick('.w[data-no="5"]'); await pg.waitForTimeout(80);
  ok(wv === 61 && await val(5) === 0, 'wheel +1 (' + wv + '), double-click -> default (' + await val(5) + ')');
  ok(await pg.evaluate(() => window.ELITA.dials.length) === nk && await pg.evaluate(() => window.ELITA.dials.every(d => d.element.parentElement.dataset.no !== undefined)), 'every knob is registered (' + nk + ')');
  await pg.evaluate(() => window.ELITA.setValue(12, 99)); ok(await pg.evaluate(() => window.ELITA.dials.find(d => d.element.parentElement.dataset.no === '12').value) === 99, 'setValue moves the knob');
}
// fold the Patch Parameters list into a strip (＋/－), not saved
{
  const w = async () => (await (await pg.$('#plist')).boundingBox()).width, mx = async () => (await (await pg.$('#main')).boundingBox()).x;
  const x0 = await mx(); ok(await w() > 300 && await pg.isVisible('#pcol') && !(await pg.isVisible('#pexpd')), 'list starts open with a － button');
  await pg.click('#pcol'); await pg.waitForTimeout(100);
  ok(await w() < 40 && await pg.isVisible('#pexpd') && !(await pg.isVisible('#pscroll')), '－ folds it into a slim strip (' + Math.round(await w()) + 'px)');
  ok(Math.abs(await mx() - x0) < 1, 'the main panel does not move when folded');
  ok(await pg.evaluate(() => document.activeElement.id) === 'pexpd' && await pg.getAttribute('#pexpd', 'aria-expanded') === 'false', 'focus moves to the ＋ button');
  await pg.evaluate(() => window.ELITA.setValue(5, 100)); await pg.waitForTimeout(150);
  ok(+(await pg.textContent('#pchip')) > 0, 'strip shows the changed count (' + await pg.textContent('#pchip') + ')');
  await pg.click('#pexpd'); await pg.waitForTimeout(100);
  ok(await w() > 300 && await pg.isVisible('#pscroll') && await pg.evaluate(() => document.activeElement.id) === 'pcol', '＋ opens it again');
  await pg.click('#pcol'); ok(await pg.evaluate(() => Object.keys(localStorage).every(k => !/fold|col|collapse/i.test(k))), 'the folded state is not saved'); await pg.click('#pexpd');
}
ok(await pg.evaluate(() => document.querySelector('h3.version').textContent) === 'ver 0.6.51', 'version label ver 0.6.51');
ok(errs.length === 0, 'no console errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
await b.close(); srv.close(); console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);
