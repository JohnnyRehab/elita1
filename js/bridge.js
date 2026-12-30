/* STRUDEL BRIDGE for ELITA-1: lets a Strudel REPL tab (https://strudel.cc) play ELITA-1 in another tab, without a virtual MIDI port.
   Android Chrome has no virtual MIDI port and no extensions, so the two tabs talk through window.postMessage instead.
   Strudel side: see STRUDEL_BRIDGE.md (a small script pasted into Strudel's prebake; it opens this page with window.open).

   Safety: only messages whose origin is in ALLOWED are looked at, and only these short MIDI messages are passed on:
     Note Off / Note On / Control Change / Pitch Bend (3 bytes), and MIDI clock / start / continue / stop (1 byte).
   Everything else (SysEx, program change, anything malformed) is dropped. Nothing is stored and nothing is sent anywhere
   except one "ready" message back to the tab that opened this page.

   Note: Strudel sends each message at the moment it is due, so this side plays it as soon as it arrives (no timers here). */
(function () {
  'use strict';
  const E = window.ELITA;
  if (!E || !E.midi || typeof E.midi.send !== 'function') return;     // midi.js must be loaded first

  const ALLOWED = ['https://strudel.cc'];                              // the only page allowed to send notes to this one
  const PROTOCOL = 'tab-bridge-midi', READY = 'tab-bridge-ready';

  /* ---------- what may pass ---------- */
  const isData = v => Number.isInteger(v) && v >= 0 && v < 128;
  function valid(b) {
    if (!Array.isArray(b) || b.length < 1 || b.length > 3 || !b.every(v => Number.isInteger(v) && v >= 0 && v < 256)) return false;
    const s = b[0];
    if (s >= 0xF8) return b.length === 1 && (s === 0xF8 || s === 0xFA || s === 0xFB || s === 0xFC);   // clock, start, continue, stop
    if (s < 0x80 || s >= 0xF0) return false;                                                            // data byte first, or SysEx / system common
    const k = s & 0xF0;
    return b.length === 3 && (k === 0x80 || k === 0x90 || k === 0xB0 || k === 0xE0) && isData(b[1]) && isData(b[2]);
  }

  /* ---------- small status line (bottom right) ---------- */
  const el = document.createElement('div');
  el.id = 'bridgestat';
  el.style.cssText = 'font:11px/1.3 monospace;opacity:.75;pointer-events:none;display:none;text-align:right;order:9;margin-left:auto;align-self:center';
  const tools = document.querySelector('#side .tools');                  // sits in the button row, so it never covers the sequencer
  if (tools) tools.appendChild(el);
  else { el.style.cssText += ';position:fixed;right:8px;bottom:4px;z-index:50'; document.body.appendChild(el); }
  let connected = false, count = 0, lastShown = 0;
  const audioOn = () => document.body.classList.contains('audio-on');
  function show(extra) {
    el.style.display = 'block';
    el.textContent = 'BRIDGE ' + (connected ? '\u25CF' : '\u25CB') + (extra ? ' ' + extra : '') + (connected && !audioOn() ? ' \u2014 tap once for audio' : '');
  }

  /* ---------- audio needs one user gesture in this tab ---------- */
  addEventListener('pointerdown', () => { try { E.engine.start(); } catch (e) {} }, {capture: true, once: true});

  /* ---------- receive ---------- */
  addEventListener('message', ev => {
    if (ALLOWED.indexOf(ev.origin) < 0) return;                         // not from the allowed page
    const m = ev.data;
    if (!m || typeof m !== 'object' || m.type !== PROTOCOL || m.v !== 1) return;
    if (!valid(m.bytes)) return;
    connected = true; count++;
    E.midi.send(m.bytes.slice());                                        // same path as a real MIDI port (channel filter, velocity, CC map...)
    const now = performance.now();
    if (now - lastShown > 150 || m.bytes[0] < 0xF0) { lastShown = now; show(count + ' msgs'); }
  });

  /* ---------- tell the opener that we are ready ---------- */
  if (window.opener && window.opener !== window) {
    ALLOWED.forEach(o => { try { window.opener.postMessage({type: READY, v: 1}, o); } catch (e) {} });
  }
  show('waiting');
  E.bridge = {allowed: ALLOWED.slice(), state: () => ({connected, count, audioOn: audioOn()})};
})();
