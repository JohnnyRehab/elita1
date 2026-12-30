/* ELITA-1 sound engine "core": the Oxo Synth2 engine (MIT, core/oxo/) compiled to Wasm and run in one AudioWorklet (see core/oxo_core.cpp, js/core/core-worklet.js).
   Oxo Synth2 is a Synth1 recreation tuned against measured renders of the original; it is THE sound engine (there is no other engine and no entry in Settings).
   If the browser cannot run it (js/loader.js) or it fails to start, the page makes no sound and says so in the console ([ELITA] No sound: ...) and in Settings (ELITA.engineStatus).
   Keeps the contract the panel code relies on: ELITA.params / ELITA.onChange in, ELITA.engine.{start, noteOn, noteOff, allOff, rawOn, rawOff, bend, ...} out.
   Voice allocation (round robin, stealing, mono / legato), portamento, unison stacks, the arpeggiator, MIDI routing and the effects are all inside the core: notes go straight to it
   Patch loading (.sy1 parsing with the measured legacy conversion) uses the same Wasm module on the main thread: ELITA.sy1Parse. */
(function () {
  const E = window.ELITA, P = E.params, S = (E.core = E.core || {});
  const BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^/]*$/, '');
  const BOOT = window.ELITA_BOOT || {unsupported: ''};                  // js/loader.js
  const VOL = 99, HIDDEN = [40, 50, 51, 86, 87, 88, 89];                // master volume id; patch values the panel has no control for (bend range, wheel sens, MIDI routing): they go to the core from E.extra
  // (the AudioWorklet side, js/core/core-worklet.js boot(), has the same stub code: the two run in different contexts and cannot share it)
  const stubs = m => { const o = {}; WebAssembly.Module.imports(m).forEach(i => { (o[i.module] = o[i.module] || {})[i.name] = () => 0; }); return o; };

  class CoreEngine {
    constructor() { this.ctx = null; this.node = null; this.out = null; this.analyser = null; this.buf = null; this.queue = []; this.ready = false; this.started = null; this.timed = null; this.status = null; this.module = null; this.synced = false; }
    // Before attach() only note events are kept: parameters are sent in full (stateEvents) when the node is created, and an older queued value must not overwrite them.
    send(ev) { if (this.ready) this.node.port.postMessage({a: [ev]}); else if (ev.k === 'on' || ev.k === 'off' || ev.k === 'sus' || ev.k === 'panic') this.queue.push(ev); }
    // everything the core needs to sound like the panel, as events
    stateEvents() {
      const a = [];
      Object.keys(P).forEach(no => a.push({k: 'p', i: no === 'vol' ? VOL : +no, v: P[no]}));
      HIDDEN.forEach(no => a.push({k: 'p', i: no, v: E.extra && E.extra[no] != null ? E.extra[no] : -9999}));
      a.push({k: 'tempo', v: S.BPM || 120});
      return a;
    }
    sendAll() { this.node.port.postMessage({a: this.stateEvents()}); }
    async compile() { if (!this.module) this.module = fetch(BASE + 'oxo_core.wasm').then(r => r.arrayBuffer()).then(b => WebAssembly.compile(b)); return this.module; }
    // Attach to an AudioContext (live or offline): load the module, create the node. Resolves when the core has booted.
    // The initial state (panel, queued events and the optional `extra` events, which may carry a time t) goes in processorOptions, not through the port: in an
    // OfflineAudioContext port messages can arrive after the first blocks have been rendered, processorOptions are there from the first block on.
    async attach(ctx, destination, extra = []) {
      this.ctx = ctx;
      await ctx.audioWorklet.addModule(BASE + 'core-worklet.js');
      const module = await this.compile();
      const init = this.stateEvents().concat(this.queue, extra); this.queue = [];
      const node = this.node = new AudioWorkletNode(ctx, 'elita-core', {numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: {module, init, status: !(ctx instanceof OfflineAudioContext)}});
      await new Promise((res, rej) => {                                  // the worklet answers {ready} when the Wasm is running, {error} when it could not start; no answer in 10 s = failure
        const t = setTimeout(() => rej(new Error('the core did not start in time')), 10000);
        node.onprocessorerror = () => { clearTimeout(t); rej(new Error('AudioWorklet processor error')); };
        node.port.onmessage = ev => { const d = ev.data || {}; if (d.ready) { clearTimeout(t); res(); } else if (d.error) { clearTimeout(t); rej(new Error(d.error)); } };
      });
      node.port.onmessage = ev => { if (ev.data && ev.data.st) this.status = ev.data; };   // the indicator data from the worklet (live context only)
      if (!(ctx instanceof OfflineAudioContext)) {
        const an = this.analyser = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; this.buf = new Float32Array(2048);
        node.connect(an); an.connect(destination || ctx.destination);
      } else node.connect(destination || ctx.destination);
      this.ready = true;
    }
    async start() {
      if (!this.started) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        const ctx = this.live = new Ctx({latencyHint: 'interactive'});   // created inside the gesture that called start()
        const mark = () => { document.body.classList.toggle('audio-on', ctx.state === 'running'); };
        ctx.addEventListener('statechange', mark);
        try { ctx.resume(); } catch (e) { /* retried on every later gesture (see unlock below) */ }
        // Do not wait for resume() here: on a phone the first touch may only have been a scroll / pinch, which is not a "user activation" (only the finger lifting is),
        // so resume() can stay pending. The core is attached anyway, and unlock() resumes the context at the next tap.
        this.started = this.attach(ctx).then(mark).catch(err => { this.started = null; this.live = null; try { ctx.close(); } catch (e) {} throw err; });
      }
      return this.started;
    }
    // Called on every real activation (pointerup / touchend / click / keydown): bring a suspended / interrupted context back (first tap, returning from another app, screen lock).
    unlock() { const c = this.live; if (c && c.state !== 'running' && c.state !== 'closed') { try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
    info() { const c = this.live; return {state: c ? c.state : 'not started', rate: c ? c.sampleRate : 0, ready: !!this.ready, secure: window.isSecureContext, worklet: typeof AudioWorkletNode !== 'undefined', peak: this.status ? Math.max(this.status.l || 0, this.status.r || 0) : null}; }
  }

  const eng = new CoreEngine();
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(n => addEventListener(n, () => eng.unlock(), true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) eng.unlock(); });
  E.CoreEngine = CoreEngine;                                           // the offline tests create their own instances
  S.POLY = 32; S.UNI_MAX = 8;
  E.engineStatus = {ok: !BOOT.unsupported, reason: BOOT.unsupported || ''};   // Settings shows this; set to ok:false (with the reason) when the core cannot run or fails to start

  // ---- .sy1 parsing on the main thread: the same Wasm module (Oxo's Sy1Codec: exact legacy-version conversion, out-of-range clamping, init values for missing lines) ----
  let parser = null;
  eng.compile().then(module => {
    const x = new WebAssembly.Instance(module, stubs(module)).exports; if (x._initialize) x._initialize();
    parser = x;
  }).catch(() => { /* the audio start reports the failure and falls back */ });
  E.sy1Parse = text => {                                               // -> {values: [99 native values], version} or null (the parser is not ready yet / failed: ui.js uses its own loader)
    if (!parser) return null;
    try {
      const b = new TextEncoder().encode(text), n = Math.min(b.length, 65536);
      new Uint8Array(parser.memory.buffer, parser.ec_sy1_text(), n).set(b.subarray(0, n));
      parser.ec_parse_sy1(n);
      const v = new Int32Array(parser.memory.buffer, parser.ec_sy1_values(), 100);
      return {values: Array.from(v.subarray(0, 99)), version: v[99]};
    } catch (e) { return null; }
  };

  const vel127 = v => Math.max(1, Math.min(127, Math.round((v === undefined ? 0.8 : v) * 127)));
  const noteOn = (n, vel) => eng.send({k: 'on', n, vel: vel127(vel)});
  const noteOff = n => eng.send({k: 'off', n});
  const allOff = () => eng.send({k: 'panic'});
  const refresh = () => eng.send({k: 'tempo', v: S.BPM || 120});
  window.ELITA.onPatchLoad = () => eng.send({k: 'pl'});               // ui.js: a patch load starts (the core fades the mix, so the parameter edits land at silence)
  window.ELITA.onChange = (no, v) => eng.send({k: 'p', i: no === 'vol' ? VOL : +no, v});
  const wave = {getValue() { if (!eng.analyser) return new Float32Array(2048); eng.analyser.getFloatTimeDomainData(eng.buf); return eng.buf; }};
  const USED = new Set(Array.from({length: 99}, (_, i) => i));
  window.ELITA.engine = {
    refresh, get POLY() { return Math.max(1, Math.min(32, P[94] || 16)); }, get unisonMax() { return S.UNI_MAX; }, get limits() { return 'oxo'; },
    bend: () => {},                                                    // pitch bend comes in as the raw 14-bit value (bendRaw): the range is the patch's #40
    bendRaw: v14 => eng.send({k: 'bend', v: Math.max(0, Math.min(16383, v14 | 0))}),
    cc: (n, v) => eng.send({k: 'cc', i: n, v}), sustain: on => eng.send({k: 'sus', v: on ? 1 : 0}), pressure: v => eng.send({k: 'pr', v}),
    levels: () => eng.status,                                          // {l, r, m}: output peaks (0..1) since the previous message and the mask of sounding voices; null before the first message
    rawOn: noteOn, rawOff: noteOff, lfoHz: () => [0, 0],
    start: () => {
      if (BOOT.unsupported) return Promise.resolve();                    // already reported by js/loader.js; the panel keeps working without sound
      // the full state goes out once, right after the first start (edits made while the node was booting were dropped by send()); every later call of start() is just "audio is on"
      return eng.start().then(() => { if (!eng.synced) { eng.synced = true; refresh(); eng.sendAll(); } }).catch(err => {      // the core could not start (module / Wasm / AudioWorklet failure)
        const why = String(err && err.message || err);
        E.engineStatus = {ok: false, reason: 'the core failed to start (' + why + ')'};
        console.error('[ELITA] No sound: the Wasm sound engine failed to start (' + why + '). The panel works, but no audio will be produced. Reloading the page may help; otherwise please use a current Chrome, Edge, Firefox or Safari.', err);
      });
    },
    noteOn, noteOff, allOff, wave: () => (eng.analyser ? wave : null), used: () => USED,
    core: eng
  };
  console.info('[ELITA] sound engine: Oxo Synth2 core (Wasm, MIT). Voices, LFO, filters, unison, arpeggiator and effects all run in the core.');
})();
