/* ELITA-1 simple sequencer panel (below the waveform): plays MML text, or ONE track of a Standard MIDI file, with the sound that is on the panel.
   Tab "MML":        text box + Play / Stop / Loop (uses ELITA.mml, js/mml.js).
   Tab "MIDI file":  Open .mid -> the track list (name, channel, notes, range) -> pick one track (and a channel, for format 0 files) -> Play.
   Options: Loop (one loop = the track's end rounded up to a whole bar), BPM from file (follow the file's tempo; off = use the BPM box),
            Pitch bend (off by default). Control changes, program changes, SysEx and text are NOT read (see js/smf.js).
   Notes are played with engine.rawOn / rawOff, so the arpeggiator is bypassed (same as MML). Nothing is sent anywhere; files are only read in this page.
   Console:  ELITA.seq.state()   ELITA.seq.stop() */
(function () {
  'use strict';
  const E = window.ELITA, SMF = E.smf, noteName = SMF.noteName;
  const KEY = 'elita1-seq-mml';
  const SAMPLE = "t120 o3 l8 q6 [c g >c e< g >c< e g]2 [f >c f a< >c< f a >c<]2;\no5 l4 q8 e g 'ceg'2 r e d c2";
  let tab = 'mml', loop = true, followBpm = true, bend = false, parsed = null, fileName = '', trackIx = -1, chan = 0;
  let timer = null, active = new Set(), playing = null, restartT = null, posT = null;
  const $ = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---------- DOM ---------- */
  const host = document.getElementById('scopebox'); if (!host) return;
  const box = $('section', 'seqbox'); box.id = 'seqbox'; box.setAttribute('aria-label', 'sequencer');
  const head = $('button', 'seqhead', 'Sequencer \u25BC'); head.type = 'button'; head.setAttribute('aria-expanded', 'false');
  const body = $('div', 'seqbody'); body.hidden = true;
  const tabs = $('div', 'seqtabs'), tMml = $('button', 'btn on', 'MML'), tMid = $('button', 'btn', 'MIDI file');
  [tMml, tMid].forEach(b => { b.type = 'button'; tabs.appendChild(b); });
  const lcd = $('div', 'seqlcd'); lcd.setAttribute('aria-live', 'polite');
  const paneM = $('div', 'seqpane'), paneF = $('div', 'seqpane'); paneF.hidden = true;
  const ta = $('textarea', 'seqta'); ta.rows = 5; ta.spellcheck = false; ta.setAttribute('aria-label', 'MML text');
  try { ta.value = localStorage.getItem(KEY) || SAMPLE; } catch (e) { ta.value = SAMPLE; }
  ['keydown', 'keyup'].forEach(n => ta.addEventListener(n, ev => ev.stopPropagation()));
  paneM.appendChild(ta);
  const fileLbl = $('label', 'btn seqopen', 'Open .mid'), fileIn = $('input'); fileIn.type = 'file'; fileIn.accept = '.mid,.midi,audio/midi,audio/x-midi'; fileLbl.appendChild(fileIn);
  const list = $('div', 'seqlist'); list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', 'tracks');
  const opts = $('div', 'seqopts');
  const chSel = $('select'); chSel.setAttribute('aria-label', 'channel');
  const chLbl = $('label', null, 'Channel '); chLbl.appendChild(chSel);
  const mkCheck = (txt, val, fn) => { const l = $('label'), c = $('input'); c.type = 'checkbox'; c.checked = val; c.addEventListener('change', () => fn(c.checked)); l.appendChild(c); l.appendChild(document.createTextNode(' ' + txt)); return [l, c]; };
  const [bpmL] = mkCheck('BPM from file', followBpm, v => { followBpm = v; again(); });
  const [bendL] = mkCheck('Pitch bend', bend, v => { bend = v; again(); });
  opts.append(chLbl, bpmL, bendL);
  paneF.append(fileLbl, list, opts);
  const bar = $('div', 'seqbar'), bPlay = $('button', 'btn', 'Play'), bStop = $('button', 'btn', 'Stop');
  [bPlay, bStop].forEach(b => { b.type = 'button'; });
  const [loopL] = mkCheck('Loop', loop, v => { loop = v; });
  bar.append(bPlay, bStop, loopL);
  body.append(tabs, lcd, paneM, paneF, bar);
  box.append(head, body); host.insertAdjacentElement('afterend', box);

  const say = t => { lcd.textContent = t; };
  const sel = () => (parsed && trackIx >= 0 ? parsed.tracks[trackIx] : null);

  /* ---------- stop / play ---------- */
  function silence() {
    clearInterval(timer); timer = null; clearTimeout(restartT); restartT = null; clearInterval(posT); posT = null;
    const en = E.engine; if (en) { active.forEach(n => en.rawOff(n)); if (playing && playing.bend && en.bendRaw) en.bendRaw(8192); }
    active.clear(); playing = null;
  }
  function stop(msg) { silence(); if (E.mml) E.mml.stop(); bPlay.classList.remove('on'); if (msg !== false) say(msg || (tab === 'mml' ? 'stopped' : info())); }

  function build() {                                                    // -> {ev: [{t, type, n, v}], loopSec, bars}
    const tr = sel(), p = parsed, fixed = followBpm ? null : E.bpm();
    const clk = SMF.clock(p, fixed), lp = SMF.loopTicks(p, tr);
    const ev = [];
    tr.events.forEach(e => {
      if (chan && e.ch !== chan) return;
      if (e.type === 'bend' && !bend) return;
      ev.push({t: clk(e.tick), type: e.type, n: e.n, v: e.v});
    });
    return {ev, loopSec: clk(lp.ticks), bars: lp.bars};
  }

  function playMidi() {
    const tr = sel(); if (!tr) { say('open a .mid file first'); return Promise.resolve(); }
    if (!tr.noteCount) { say('this track has no notes'); return Promise.resolve(); }
    if (followBpm && parsed.tempos.length) E.setBpm(Math.round(parsed.tempos[0].bpm));
    const b = build(), en = E.engine;
    return en.start().then(() => {
      silence(); bPlay.classList.add('on');
      let t0 = performance.now() + 40, k = 0, round = 0;
      playing = {bend};
      const tick = () => {
        const now = (performance.now() - t0) / 1000;
        while (k < b.ev.length && b.ev[k].t <= now) {
          const e = b.ev[k++];
          if (e.type === 'on') { if (active.has(e.n)) en.rawOff(e.n); en.rawOn(e.n, e.v / 127); active.add(e.n); }
          else if (e.type === 'off') { if (active.has(e.n)) { en.rawOff(e.n); active.delete(e.n); } }
          else if (en.bendRaw) en.bendRaw(e.v);
        }
        if (k >= b.ev.length && now >= b.loopSec) {                      // end of the track (rounded up to a bar)
          if (loop) { active.forEach(n => en.rawOff(n)); active.clear(); if (bend && en.bendRaw) en.bendRaw(8192); t0 += b.loopSec * 1000; k = 0; round++; }
          else { stop(); }
        }
      };
      timer = setInterval(tick, 5);
      posT = setInterval(() => {
        if (!playing) return; const s = Math.max(0, (performance.now() - t0) / 1000);
        say(info() + '\nbar ' + Math.min(b.bars, Math.floor(s / b.loopSec * b.bars) + 1) + '/' + b.bars + (loop ? '  loop ' + (round + 1) : ''));
      }, 250);
    });
  }

  function playMml() {
    const text = ta.value;
    try { localStorage.setItem(KEY, text); } catch (e) { /* private mode */ }
    silence(); bPlay.classList.add('on');
    return E.mml.play(text).then(p => {
      const w = p.warnings.length ? '\n' + p.warnings[0] + (p.warnings.length > 1 ? ' (+' + (p.warnings.length - 1) + ' more)' : '') : '';
      if (!p.events.length) { stop('nothing to play' + w); return; }
      say('playing ' + p.duration.toFixed(1) + ' s' + (loop ? '  loop' : '') + w);
      restartT = setTimeout(function again2() {
        restartT = null; if (!bPlay.classList.contains('on')) return;
        if (loop) playMml(); else stop();
      }, p.duration * 1000 + 60);
    });
  }

  const again = () => { if (bPlay.classList.contains('on') && tab === 'midi') playMidi(); };
  bPlay.addEventListener('click', () => (tab === 'mml' ? playMml() : playMidi()));
  bStop.addEventListener('click', () => { stop(); if (E.engine) E.engine.allOff(); });

  /* ---------- MIDI file ---------- */
  function info() {
    if (!parsed) return 'no file';
    const tr = sel(), lp = tr ? SMF.loopTicks(parsed, tr) : null, t = parsed.tempos;
    const tempo = t.length ? Math.round(t[0].bpm) + ' bpm' + (t.length > 1 ? ' (varies)' : '') : '120 bpm (not in file)';
    const sg = parsed.sigs.length ? parsed.sigs[0].num + '/' + parsed.sigs[0].den : '4/4';
    return fileName + '  format ' + parsed.format + '  ' + parsed.tracks.length + ' tracks\n' + tempo + '  ' + sg + (lp ? '  ' + lp.bars + ' bars' : '');
  }
  function paintList() {
    list.textContent = '';
    parsed.tracks.forEach((tr, i) => {
      const b = $('button', 'seqtr' + (i === trackIx ? ' sel' : '') + (tr.noteCount ? '' : ' empty') + (tr.drum ? ' drum' : ''));
      b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', i === trackIx ? 'true' : 'false');
      const chs = tr.channels.length ? 'ch' + tr.channels.join(',') : '-';
      b.textContent = (i + 1) + ' ' + (tr.name || '(no name)') + '  ' + chs + '  ' + tr.noteCount + ' notes' + (tr.noteCount ? '  ' + noteName(tr.lo) + '-' + noteName(tr.hi) : '') + (tr.drum ? '  [drum]' : '');
      b.addEventListener('click', () => pick(i));
      list.appendChild(b);
    });
  }
  function paintCh() {
    const tr = sel(); chSel.textContent = '';
    const add = (v, t) => { const o = $('option', null, t); o.value = v; chSel.appendChild(o); };
    add(0, 'all'); if (tr) tr.channels.forEach(c => add(c, String(c)));
    chan = 0; chSel.value = '0'; chLbl.hidden = !(tr && tr.channels.length > 1);
  }
  function pick(i) {
    if (!parsed || !parsed.tracks[i] || i === trackIx) return;
    trackIx = i; paintList(); paintCh(); say(info()); again();
  }
  chSel.addEventListener('change', () => { chan = +chSel.value; again(); });

  async function openFile(f) {
    stop(false);
    try {
      const p = SMF.parse(await f.arrayBuffer());
      parsed = p; fileName = f.name.slice(0, 40);
      const first = p.tracks.findIndex(t => t.noteCount && !t.drum), any = p.tracks.findIndex(t => t.noteCount);
      trackIx = first >= 0 ? first : any;
      paintList(); paintCh(); say(info() + (p.warnings.length ? '\n' + p.warnings[0] : '') + (any < 0 ? '\nno notes in this file' : ''));
    } catch (e) { parsed = null; trackIx = -1; list.textContent = ''; say('could not read ' + f.name.slice(0, 40) + ': ' + (e.message || e)); }
  }
  fileIn.addEventListener('change', () => { const f = fileIn.files && fileIn.files[0]; if (f) openFile(f); fileIn.value = ''; });

  /* ---------- tabs / fold ---------- */
  function setTab(t) {
    if (t === tab) return; stop(false); tab = t;
    tMml.classList.toggle('on', t === 'mml'); tMid.classList.toggle('on', t === 'midi');
    paneM.hidden = t !== 'mml'; paneF.hidden = t !== 'midi'; say(t === 'mml' ? 'MML' : info());
  }
  tMml.addEventListener('click', () => setTab('mml')); tMid.addEventListener('click', () => setTab('midi'));
  head.addEventListener('click', () => {
    body.hidden = !body.hidden; head.textContent = 'Sequencer ' + (body.hidden ? '\u25BC' : '\u25B2'); head.setAttribute('aria-expanded', body.hidden ? 'false' : 'true');
  });
  say('MML: write notes, then Play');

  E.seq = {state: () => ({tab, playing: bPlay.classList.contains('on'), track: trackIx, channel: chan, loop, followBpm, bend, active: active.size}), stop: () => stop(), open: () => { if (body.hidden) head.click(); }};
})();
