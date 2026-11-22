/* ELITA-1 sound engine, AudioWorklet side (v0.5.7b4): runs the Wasm core (core/oxo_core.cpp = the Oxo Synth2 engine, MIT) and nothing else.
   Messages from the main thread (port.postMessage): {a: [event, ...]} a batch of events, {module} the compiled Wasm module (when it was not passed in processorOptions).
   Back to the main thread (live context only): {st: 1, l, r, m} about 30 times a second: output peaks of the left / right channel since the last message, and a bit mask of the sounding voices.
   event = {k, ...}: k 'p' {i, v} parameter (Synth1 index 0..98 native value, 99 = master volume, v = -9999: the default) / 'tempo' {v} BPM / 'on' {n, vel 1..127} / 'off' {n} / 'sus' {v} sustain pedal /
   'cc' {i, v} / 'bend' {v: 0..16383} / 'pr' {v} channel pressure / 'panic' all notes off / 'pl' a patch load starts. An event with t (context seconds) is applied at the first block that starts
   at or after t (the offline tests use this); live events have no t and are applied at once. Voice allocation, mono / legato, portamento and the arpeggiator are inside the core. */
class ElitaCore extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const o = options.processorOptions || {};
    this.ready = false; this.pend = []; this.status = !!o.status; this.acc = 0;     // status: live context only (the indicator in js/voiceind.js); offline renders post nothing
    this.port.onmessage = ev => {
      const d = ev.data;
      if (d.module) this.boot(d.module);
      if (d.a) this.queue(d.a);
    };
    if (o.module) this.boot(o.module);
    if (o.init) this.queue(o.init);                      // initial state and (offline) timed events: present from the first block on
  }
  boot(module) {
    try { this.boot2(module); } catch (err) { this.port.postMessage({error: String(err && err.message || err)}); }
  }
  boot2(module) {
    const stubs = {};                                    // the module imports a few WASI functions (fd_write ...) that libc++ links in; the engine never calls them
    WebAssembly.Module.imports(module).forEach(i => { (stubs[i.module] = stubs[i.module] || {})[i.name] = () => 0; });
    const e = this.e = new WebAssembly.Instance(module, stubs).exports;
    if (e._initialize) e._initialize();
    e.ec_init(sampleRate);
    this.views();
    this.ready = true;
    this.port.postMessage({ready: true});
  }
  views() {                                              // the output buffers live in Wasm memory: look again if the memory has grown
    const e = this.e;
    this.l = new Float32Array(e.memory.buffer, e.ec_out_l(), 1024);
    this.r = new Float32Array(e.memory.buffer, e.ec_out_r(), 1024);
  }
  queue(list) {
    for (const ev of list) {
      const t = ev.t;
      if (t === undefined || t === null) this.apply(ev); else { this.pend.push(ev); this.pend.sort((x, y) => x.t - y.t); }
    }
  }
  apply(ev) {
    const e = this.e; if (!e) return;
    switch (ev.k) {
      case 'p': e.ec_set_param(ev.i, Math.round(ev.v)); break;
      case 'tempo': e.ec_set_tempo(ev.v); break;
      case 'on': e.ec_note_on(ev.n, ev.vel); break;
      case 'off': e.ec_note_off(ev.n); break;
      case 'sus': e.ec_sustain(ev.v ? 1 : 0); break;
      case 'cc': e.ec_cc(ev.i, ev.v); break;
      case 'bend': e.ec_bend(ev.v); break;
      case 'pr': e.ec_pressure(ev.v); break;
      case 'panic': e.ec_panic(); break;
      case 'pl': e.ec_patch_begin(); break;
      default: break;
    }
  }
  process(inputs, outputs) {
    const out = outputs[0];
    if (!this.ready || !out || !out.length) return true;
    while (this.pend.length && this.pend[0].t <= currentTime + 1e-9) this.apply(this.pend.shift());
    const n = Math.min(out[0].length, 1024), e = this.e;
    e.ec_process(n);
    if (this.l.buffer !== e.memory.buffer) this.views();
    if (this.status && (this.acc += n) >= sampleRate / 30) { this.acc = 0; this.port.postMessage({st: 1, l: e.ec_peak_l(), r: e.ec_peak_r(), m: e.ec_voice_mask() >>> 0}); }   // about 30 times a second
    out[0].set(this.l.subarray(0, n));
    if (out[1]) out[1].set(this.r.subarray(0, n));
    return true;
  }
}
registerProcessor('elita-core', ElitaCore);
