/* ELITA-1 panel (SVG knobs from js/knob.js, plus HTML buttons). Every control is registered under its Synth1 parameter number (raw values).
   Host hooks:  ELITA.onChange = (no, value) => {}   called when the user moves a control
                ELITA.set(no, value)                 move a control without firing onChange
                ELITA.loadSy1(text)                  load a .sy1 patch into the panel
   Knobs: drag up/down, mouse wheel (+shift = x8), double-click = default. Buttons: click. LCD: click / right-click / wheel. */
(function () {
  const P = {}, DEF = {}, ctl = {}, NAME = {};
  let silent = false, sect = '';
  const E = window.ELITA = {params: P, names: NAME, defaults: DEF, onChange: null, set, loadSy1, dials: [], choose: (no, v) => choose(no, v), setValue: (no, v) => choose(no, v), range: no => RNG[no] || [0, 127]};
  const cssv = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;
  E.recolor = () => E.dials.forEach(d => { d.colorize('accent', cssv('--knob-acc', '#ff4a36')); d.colorize('fill', cssv('--knob', '#2b2b2b')); });   // called by js/theme.js
  const $ = id => document.getElementById(id);
  const h = (tag, cls, p, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; p.appendChild(e); return e; };
  const sec = (id, name) => { sect = name; return h('div', 'body', $(id)); };
  const row = (p, c) => h('div', 'row ' + (c || ''), p);
  const col = (p, c) => h('div', 'col ' + (c || ''), p);
  const cell = (p, label) => { const c = h('div', 'ctl', p), w = h('div', 'w', c); if (label) h('span', '', c, label); return w; };
  const btn = (p, cls, text) => { const b = h('button', cls, p, text); b.type = 'button'; return b; };
  const T = a => a.map((t, v) => ({v, t}));

  // Single source of truth: ELITA.params (P). Every write goes through set() (normalises the value, moves the control silently) and emit() (updates P, tells the engine);
  // choose() / ELITA.setValue() = set + emit, the one call for MIDI, the text boxes and anything new. Controls never hold a value of their own.
  // CORE = the native range of every Synth1 parameter, as the sound core plays it (core/oxo/Params.hpp; core/tests/test_ranges.mjs keeps this line in step with it).
  // RNG = what a control accepts: its own range, cut down to CORE, so the panel, the text boxes, MIDI CC and export never hold a value the core would clamp.
  const CORE = {0:[0,3],1:[1,4],2:[0,127],3:[0,127],4:[0,1],5:[0,127],6:[0,1],7:[0,1],8:[0,127],9:[-24,24],10:[0,1],11:[0,127],12:[0,127],13:[0,127],14:[0,4],15:[0,127],16:[0,127],17:[0,127],18:[0,127],19:[0,127],20:[0,127],21:[0,127],22:[0,127],23:[0,127],24:[0,1],25:[0,127],26:[0,127],27:[0,127],28:[0,127],29:[0,127],30:[0,127],31:[1,4],32:[0,3],33:[0,18],34:[0,127],35:[0,19],36:[0,127],37:[0,127],38:[0,2],39:[0,127],40:[0,24],41:[1,7],42:[0,5],43:[0,127],44:[0,127],45:[0,127],46:[1,7],47:[0,5],48:[0,127],49:[0,127],50:[0,127],51:[0,127],52:[0,127],53:[0,127],54:[0,127],55:[0,127],56:[0,127],57:[0,1],58:[0,1],59:[0,1],60:[0,127],61:[0,127],62:[0,127],63:[0,127],64:[1,4],65:[0,1],66:[0,1],67:[0,1],68:[0,1],69:[0,1],70:[0,1],71:[0,2],72:[0,127],73:[0,1],74:[0,1],75:[0,127],76:[0,127],77:[0,1],78:[0,9],79:[0,127],80:[0,127],81:[0,127],82:[0,2],83:[0,127],84:[0,127],85:[0,48],86:[-1,65535],87:[-1,65535],88:[-1,65535],89:[-1,65535],90:[0,127],91:[0,127],92:[0,127],93:[2,8],94:[1,32],95:[0,127],96:[0,3],97:[0,1],98:[0,127]};
  const RNG = {};
  function reg(no, def, fn, label, rng) { const c = CORE[no]; rng = rng ? (c ? [Math.max(rng[0], c[0]), Math.min(rng[1], c[1])] : rng) : c; if (rng) RNG[no] = rng; ctl[no] = fn; P[no] = DEF[no] = def; NAME[no] = sect + ' ' + label; silent = true; fn(def); silent = false; }
  function emit(no, v) { if (silent) return; P[no] = v; $('pinfo').textContent = NAME[no] + ' = ' + v; if (E.onChange) E.onChange(no, v); }
  E.coreRange = CORE;
  function norm(no, v) { v = Math.round(+v); if (!isFinite(v)) return DEF[no]; const r = RNG[no]; return r ? Math.max(r[0], Math.min(r[1], v)) : v; }
  function set(no, v) { if (!ctl[no]) return; v = norm(no, v); silent = true; try { ctl[no](v); } finally { silent = false; } P[no] = v; }
  const choose = (no, v) => { if (!ctl[no]) return; set(no, v); emit(no, P[no]); };

  /* ---- widgets ---- */
  // knobs: the built-in SVG knob (js/knob.js)
  const knobs = [];
  function build(K) {
    K.w.textContent = ''; if (K.d) { E.dials = E.dials.filter(x => x !== K.d); K.d.destroy(); }
    const d = ELITA_KNOB.create(K.w, {size: K.size, min: 0, max: K.max, value: P[K.no] !== undefined ? P[K.no] : K.def});
    d.colorize('accent', cssv('--knob-acc', '#ff4a36')); d.colorize('fill', cssv('--knob', '#2b2b2b')); E.dials.push(d);
    d.on('change', x => emit(K.no, Math.round(x)));
    K.d = d;
  }
  function knob(p, no, label, def = 0, size = 30) {
    const max = Math.min(127, CORE[no] ? CORE[no][1] : 127);   // a knob has exactly the core's steps (delay time 0..19, unison pitch 0..48)
    const w = cell(p, label); w.dataset.no = no;      // data-no: lets js/midi.js find the knob for CC learn
    const K = {no, w, size, def, max, d: null}; knobs.push(K); silent = true; build(K); silent = false;
    const put = v => { v = Math.max(0, Math.min(max, Math.round(v))); silent = true; K.d.value = v; silent = false; emit(no, v); };
    w.addEventListener('dblclick', () => put(DEF[no]));
    w.addEventListener('wheel', e => { e.preventDefault(); put(P[no] + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 8 : 1)); }, {passive: false});
    reg(no, def, v => { K.d.value = v; }, label, [0, max]);
  }
  // lamp + dark button; led: 'r' red, 'g' green, 'n' = number button that turns yellow
  function sw(p, no, label, def = 0, led = 'r', text) {
    const t = h('span', 'tg ' + led, p); h('i', 'led', t);
    const b = btn(t, 'sb', text || label), show = v => t.classList.toggle('on', !!v);
    b.onclick = () => { const v = P[no] ? 0 : 1; show(v); emit(no, v); };
    reg(no, def, show, label, [0, 1]);
  }
  // LCD-style button that cycles through items
  // pop-up list for the LCD buttons that have many choices (effect type, delay type, chorus type): click the LCD, pick one directly
  let menuEl = null;
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
  document.addEventListener('pointerdown', e => { if (menuEl && !menuEl.contains(e.target) && !e.target.closest('.lcd.pop')) closeMenu(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('blur', closeMenu);
  function openMenu(anchor, no, items, cols, skip) {
    closeMenu();
    const m = menuEl = h('div', 'lcdmenu', document.body); m.setAttribute('role', 'listbox');
    const shown = items.map((it, v) => [it, v]).filter(x => !skip.includes(x[1])), rows = Math.ceil(shown.length / cols);
    m.style.gridTemplateRows = `repeat(${rows}, auto)`;
    shown.forEach(([it, v]) => {
      const o = h('button', 'lcdopt' + (v === P[no] ? ' sel' : ''), m, it.img ? `<img src="img/${it.img}.svg" alt="">` : it.t);
      o.type = 'button'; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', v === P[no]);
      o.onclick = () => { choose(no, v); closeMenu(); };
    });
    const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
    m.style.left = Math.max(4, Math.min(r.left, window.innerWidth - mw - 4)) + 'px';
    m.style.top = Math.max(4, Math.min(r.top, window.innerHeight - mh - 4)) + 'px';
  }
  function lcd(p, no, label, items, def = 0, pop) {
    items = items.map(i => typeof i === 'string' ? {t: i} : i);
    const b = btn(p, 'lcd'), show = v => { const it = items[v]; b.innerHTML = it ? (it.img ? `<img src="img/${it.img}.svg" alt="">` : it.t) : '?' + v; };
    const skip = (pop && pop.skip) || [], ok = v => !skip.includes(v) && (!RNG[no] || (v >= RNG[no][0] && v <= RNG[no][1]));
    const go = d => { let v = P[no]; for (let i = 0; i < items.length; i++) { v = (v + d + items.length) % items.length; if (ok(v)) return choose(no, v); } };
    if (pop) { b.classList.add('pop'); b.title = 'click: choose from the list (right-click / wheel: step)'; b.onclick = () => openMenu(b, no, items, pop.cols || 1, pop.skip || []); }
    else b.onclick = () => go(1);
    b.oncontextmenu = e => { e.preventDefault(); go(-1); };
    b.onwheel = e => { e.preventDefault(); go(e.deltaY < 0 ? 1 : -1); };
    reg(no, def, show, label);
  }
  function num(p, no, label, min, max, def) {
    const w = h('div', 'ctl', p), b = h('div', 'nbox', w), v = h('span', '', b), a = h('span', 'ar', b);
    const up = btn(a, '', '▲'), dn = btn(a, '', '▼');
    const put = x => { x = Math.max(min, Math.min(max, x)); v.textContent = x; emit(no, x); };
    up.onclick = () => put(P[no] + 1); dn.onclick = () => put(P[no] - 1);
    b.onwheel = e => { e.preventDefault(); put(P[no] + (e.deltaY < 0 ? 1 : -1)); };
    if (label) h('span', '', w, label);
    reg(no, def, x => { v.textContent = x; }, label, [min, max]);
  }
  function radio(p, no, v, c) {
    const l = h('label', 'lamp', p), i = h('input', '', l);
    i.type = 'radio'; i.name = 'p' + no; i.value = v; h('i', '', l);
    if (c && c.img) { const im = h('img', '', l); im.src = 'img/' + c.img + '.svg'; im.alt = c.img; } else if (c && c.t) l.append(c.t);
    i.onchange = () => emit(no, v);
  }
  const regRadio = (no, def, label) => reg(no, def, v => document.querySelectorAll('input[name=p' + no + ']').forEach(x => { x.checked = +x.value === +v; }), label);
  const cycle = (p, no, vals, text) => { btn(p, 'sb', text).onclick = () => choose(no, vals[(vals.indexOf(P[no]) + 1) % vals.length]); };
  // lamp list; `button` adds a cycling button above it (Synth1 "type" / "range" / "dest.")
  function lamps(p, no, items, def, cls, label, button) {
    const w = h('div', 'lw', p);
    if (button) cycle(w, no, items.map(i => i.v), button);
    const box = h('div', 'lamps ' + (cls || ''), w);
    items.forEach(it => radio(box, no, it.v, it));
    regRadio(no, def, label);
  }

  /* ---- value lists (display order; raw values follow Synth1 files) ---- */
  const W1 = [{v: 0, img: 'sin'}, {v: 1, img: 'saw'}, {v: 3, img: 'triangle'}, {v: 2, img: 'square'}];
  const WS = [{v: 0, img: 'sin'}, {v: 2, img: 'saw'}, {v: 1, img: 'triangle'}, {v: 3, img: 'square'}];   // sub wave: 1 = triangle (confirmed), 2/3 unverified
  const W2 = [{v: 3, img: 'triangle'}, {v: 2, img: 'square'}, {v: 1, img: 'saw'}, {v: 4, t: 'noise'}];

  /* ---- Oscillators (compact: knobs 30px, 3 stretched rows) ---- */
  let o = sec('oscillators', 'osc'), g = h('div', 'osc', o), r, c;
  r = row(g); h('span', 'tag', r, '1'); lamps(r, 0, W1, 1, 'g2', 'osc1 wave'); knob(r, 76, 'det'); knob(r, 45, 'FM');
  r = row(g); knob(r, 95, 'sub'); lamps(r, 96, WS, 1, 'g2', 'sub wave'); lamps(r, 97, T(['0oct', '-1oct']), 1, '', 'sub oct');
  c = col(g, 'o2'); r = row(c); h('span', 'tag', r, '2'); lamps(r, 1, W2, 1, 'g2', 'osc2 wave'); knob(r, 2, 'pitch', 64); knob(r, 3, 'fine', 66);
  r = row(c, 'sw3'); sw(r, 7, 'ring'); sw(r, 6, 'sync'); sw(r, 4, 'track', 1, 'g');
  c = col(g); num(c, 9, 'key shift', -24, 24, 0);
  r = row(c); knob(r, 5, 'mix'); knob(r, 8, 'p/w', 127); knob(r, 91, 'phase'); knob(r, 72, 'tune', 64);
  r = row(g, 'span'); sw(r, 10, 'm.env'); knob(r, 12, 'A'); knob(r, 13, 'D', 64); knob(r, 11, 'amt', 64);
  lamps(r, 71, T(['osc2', 'FM', 'p/w']), 0, 'h', 'm.env dest', 'dest.');

  /* ---- LFO 1 | shared destination names | LFO 2 ---- */
  o = sec('lfo', 'lfo'); g = h('div', 'lfo7', o);
  const LD = ['osc2', 'osc1,2', 'filter', 'amp', 'p/w', 'FM', 'pan'];
  const LT = ['saw↓', {img: 'triangle'}, {img: 'square'}, 's&h', 'rnd', {img: 'sin'}];   // raw 0..5 = saw down / tri / pulse / s&h / smoothed random / sine (manual + OpenSynth1; AU measurement: 0, 1, 5 agree)
  const l1 = h('div', 'lb', g), mid = h('div', 'lc', g), l2 = h('div', 'lb rr', g);
  [[l1, 1, 57, 42, 41, 43, 44, 67, 68, 2], [l2, 2, 58, 47, 46, 48, 49, 69, 70, 3]].forEach(([b, n, on, ty, ds, sp, am, ts, ks, dd]) => {
    sect = 'lfo' + n;
    const q = row(b); if (n === 1) { sw(q, on, 'on', 0, 'n', '1'); lcd(q, ty, 'type', LT, 2); cycle(q, ds, [1, 2, 3, 4, 5, 6, 7], 'dst'); }
    else { cycle(q, ds, [1, 2, 3, 4, 5, 6, 7], 'dst'); lcd(q, ty, 'type', LT, 2); sw(q, on, 'on', 0, 'n', '2'); }
    const k = row(b); knob(k, sp, 'spd', 64); knob(k, am, 'amt', 32);
    const s = col(k, 'sws'); h('span', 'sync', s, '-sync-'); sw(s, ts, 'tempo', 0, 'g'); sw(s, ks, 'key', 0, 'g');
    P[ds] = dd;
  });
  LD.forEach((t, i) => { radio(mid, 41, i + 1, null); h('span', '', mid, t); radio(mid, 46, i + 1, null); });
  sect = 'lfo1'; regRadio(41, 2, 'dst'); sect = 'lfo2'; regRadio(46, 3, 'dst');

  /* ---- Amplifier ---- */
  o = sec('amplifier', 'amp'); r = row(o);
  knob(r, 25, 'A'); knob(r, 26, 'D', 64); knob(r, 27, 'S', 100); knob(r, 28, 'R', 40); knob(r, 29, 'gain', 100); knob(r, 30, 'vel', 64);

  /* ---- Filter (type row stays under frq / res as requested) ---- */
  o = sec('filter', 'filter'); r = row(o);
  knob(r, 15, 'A'); knob(r, 16, 'D', 70); knob(r, 17, 'S', 40); knob(r, 18, 'R', 40); knob(r, 21, 'amt', 85);
  r = row(o);
  knob(r, 19, 'frq', 80); knob(r, 20, 'res', 20); knob(r, 23, 'sat'); knob(r, 22, 'trk'); sw(r, 24, 'vel', 1, 'g');
  r = row(o, 'ftype');
  cycle(r, 14, [0, 1, 2, 3, 4], 'type');
  lamps(r, 14, T(['LP12', 'LP24', 'HP12', 'BP12', 'LPDL']), 1, 'h', 'type');

  /* ---- Arpeggiator (one row: ON | type | range | beat | gate) ---- */
  o = sec('arpeggiator', 'arp'); r = row(o);
  sw(r, 59, 'on', 0, 'r', 'ON');
  lamps(r, 31, [{v: 1, t: 'u/d'}, {v: 2, t: 'up'}, {v: 3, t: 'down'}, {v: 4, t: 'rnd'}], 1, '', 'type', 'type');
  lamps(r, 32, T(['1oct', '2oct', '3oct', '4oct']), 0, '', 'range', 'range');
  num(r, 33, 'beat', 0, 18, 11); knob(r, 34, 'gate', 64);

  /* ---- Effect / Equalizer-Pan / Tempo Delay / Chorus ---- */
  o = sec('effect', 'fx'); r = row(o);
  sw(r, 77, 'on', 0, 'r', 'ON'); lcd(r, 78, 'type', ['a.d.1', 'a.d.2', 'd.d.', 'deci.', 'r.m.', 'comp.', 'ph.1', 'ph.2', 'ph.3', 'ph.4'], 0, {cols: 2});
  knob(r, 79, 'ctl1', 0, 28); knob(r, 80, 'ctl2', 0, 28); knob(r, 81, 'level', 0, 28);
  o = sec('equalizer-pan', 'eq'); r = row(o);
  knob(r, 61, 'freq', 64); knob(r, 62, 'level', 64); knob(r, 63, 'Q', 64); knob(r, 60, 'tone', 64); knob(r, 90, 'L-R', 64);
  o = sec('tempo-delay', 'delay'); r = row(o, 'split');
  c = col(r, 'sw'); sw(c, 65, 'on', 0, 'r', 'ON'); lcd(c, 82, 'type', ['ST', 'X', 'PP'], 0, {cols: 1});
  r = row(r, 'kn');
  knob(r, 35, 'time', 8, 28); knob(r, 83, 'sprd', 66, 28); knob(r, 36, 'fdbk', 40, 28); knob(r, 98, 'tone', 64, 28); knob(r, 37, 'd/w', 20, 28);
  o = sec('chrous-flanger', 'chorus'); r = row(o, 'split');
  c = col(r, 'sw'); sw(c, 66, 'on', 0, 'r', 'ON'); lcd(c, 64, 'type', ['x0?', 'x1', 'x2', 'x3', 'x4'], 2, {cols: 1, skip: [0, 3]});
  r = row(r, 'kn');
  knob(r, 52, 'time', 64, 28); knob(r, 53, 'deph', 64, 28); knob(r, 54, 'rate', 50, 28); knob(r, 55, 'fdbk', 64, 28); knob(r, 56, 'levl', 64, 28);

  /* ---- Voice (bottom strip, one row) ---- */
  o = sec('voice', 'voice'); r = row(o);
  lamps(r, 38, T(['poly', 'mono', 'legato']), 0, '', 'mode'); num(r, 94, 'poly', 1, 32, 16);
  sw(r, 73, 'unison', 0, 'g'); knob(r, 39, 'porta'); sw(r, 74, 'auto', 0, 'g');
  num(r, 93, 'num', 2, 8, 4); knob(r, 75, 'det', 40); knob(r, 92, 'phase'); knob(r, 84, 'sprd', 64); knob(r, 85, 'pitch', 24);

  /* ---- Bottom: vol ---- */
  sect = 'vol'; knob($('vol'), 'vol', 'vol', 100, 40);

  // ELITA.check(): every knob / switch / number box must show what ELITA.params holds, and every value must be inside its range. Returns the list of mismatches (empty = consistent).
  E.check = () => {
    const bad = [];
    E.dials.forEach(d => { const w = d.element && d.element.parentElement, no = w && w.dataset.no; if (no !== undefined && d.value !== P[no]) bad.push({no, shown: d.value, value: P[no]}); });
    Object.keys(RNG).forEach(no => { if (P[no] < RNG[no][0] || P[no] > RNG[no][1]) bad.push({no, range: RNG[no], value: P[no]}); });
    return bad;
  };

  /* ---- patch loading ---- */
  E.extra = {}; E.patch = {name: 'Init patch', color: 'default'};   // extra: numbers in the file that have no control on the panel (e.g. #40, #50, #51, #86-89), kept so export can write them back
  // Synth1 converts the values of old patches (ver 105 and below) when it loads them and writes them back as ver=113. Measured on 6 factory patches saved by the real Synth1 (36 of 36 values agree):
  // #21 filter env amount new = floor(63.5 + old / 2); #37 delay d/w new = floor(old / 2); #16 / #18 / #26 / #28 decay / release time via the table below (17 measured points; 0 and 127 are assumed ends);
  // #55 chorus feedback 0 -> 64; #54 chorus rate 64 -> 50 (one observation each). Versions 106-112 are not known to be converted, so they are left as they are.
  const TPTS = [[0, 0], [19, 6], [28, 23], [32, 29], [33, 30], [34, 32], [35, 33], [47, 47], [56, 55], [64, 62], [67, 65], [76, 73], [78, 74], [80, 76], [91, 86], [92, 87], [102, 97], [105, 100], [127, 122]];
  const tmap = v => { for (let i = 0; i < TPTS.length - 1; i++) { const [a, b] = TPTS[i], [c, d] = TPTS[i + 1]; if (v >= a && v <= c) return Math.round(b + (d - b) * (v - a) / (c - a)); } return v; };
  const legacy = (no, v) => no === 21 ? Math.floor(63.5 + v / 2) : no === 37 ? Math.floor(v / 2) : (no === 16 || no === 18 || no === 26 || no === 28) ? tmap(v) : no === 55 ? (v === 0 ? 64 : v) : no === 54 ? (v === 64 ? 50 : v) : v;
  // LFO destination (#41, #46): the .sy1 value is 0-based (0 osc2, 1 osc1&2, 2 filter, 3 amp, 4 p/w, 5 FM, 6 pan; Synth1 measurement + OpenSynth1), the panel and the engines count from 1
  const LFODEST = no => no === 41 || no === 46;
  // v0.5.7b4: the .sy1 values are the NATIVE values (Oxo Synth2 / the original AU: LFO destination 1..7, the same numbers as the panel). Up to 0.5.7d the loader shifted them by one (0-based): that sent a file's
  // "filter" (3) to the amp and a "pan" (7) to nothing. With the Wasm core, parsing is done by Oxo's Sy1Codec (exact per-version legacy conversion, out-of-range clamping, init values for missing lines).
  function loadParsed(text, parsed) {
    const L = text.replace(/\r/g, '').split('\n');
    E.extra = {}; let n = 0;
    for (let no = 0; no < 99; no++) { const v = parsed.values[no]; if (ctl[no]) { set(no, v); n++; } else E.extra[no] = v; }
    Object.keys(P).forEach(no => { if (E.onChange && no !== 'vol') E.onChange(+no, P[no]); });
    Object.keys(E.extra).forEach(no => { if (E.onChange) E.onChange(+no, E.extra[no]); });      // hidden values (bend range, wheel sens, MIDI routing) go to the core too
    const cm = (L[1] || '').match(/^color=(.*)$/);
    E.patch = {name: L[0] || '(no name)', color: cm ? cm[1].trim() : 'default'};
    return {name: E.patch.name, ver: parsed.version ? String(parsed.version) : '', applied: n, converted: parsed.version > 0 && parsed.version < 112};
  }
  function loadSy1(text) {
    if (E.onPatchLoad) E.onPatchLoad();
    const parsed = E.sy1Parse ? E.sy1Parse(text) : null;
    if (parsed) return loadParsed(text, parsed);
    const L = text.replace(/\r/g, '').split('\n');
    const ver = parseInt((L[2] || '').replace(/^ver=/, ''), 10), old = ver > 0 && ver <= 105;
    Object.keys(DEF).forEach(no => { if (no !== 'vol') set(no, DEF[no]); });   // old patches lack some numbers
    E.extra = {};
    let n = 0;
    L.slice(3).forEach(l => { const m = l.match(/^\s*(\d+)\s*,\s*(-?\d+)\s*$/); if (!m) return; const no = +m[1], v = old ? legacy(no, +m[2]) : +m[2]; if (ctl[no]) { set(no, LFODEST(no) ? Math.max(1, Math.min(7, v)) : v); n++; } else E.extra[no] = v; });
    Object.keys(P).forEach(no => { if (E.onChange && no !== 'vol') E.onChange(+no, P[no]); });
    const cm = (L[1] || '').match(/^color=(.*)$/);
    E.patch = {name: L[0] || '(no name)', color: cm ? cm[1].trim() : 'default'};
    return {name: E.patch.name, ver: (L[2] || '').replace(/^ver=/, ''), applied: n, converted: old};
  }
  // Export the current panel as a Synth1 .sy1 text (CRLF, factory order for #0-72, then #73-98). ver=113 because #73-98 are included.
  const ORDER = [0, 45, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 71, 72, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 59, 31, 32, 33, 34, 65, 35, 36, 37, 66, 64, 52, 53, 54, 55, 56, 60, 61, 62, 63, 38, 39, 40, 50, 51, 57, 41, 42, 43, 44, 67, 68, 58, 46, 47, 48, 49, 69, 70];
  const SPARE = {40: 12, 50: 127, 51: 127};                      // used when the loaded patch did not carry them (factory values)
  E.exportSy1 = function (name) {
    const ascii = s => String(s).replace(/[\r\n]/g, ' ').replace(/[^\x20-\x7e]/g, '_').trim();   // Synth1 reads names in the system code page, so keep the file ASCII
    const order = ORDER.slice(); for (let i = 73; i <= 98; i++) order.push(i);
    const out = [ascii(name || E.patch.name) || 'patch', 'color=' + ascii(E.patch.color || 'default'), 'ver=113'];
    order.forEach(no => { const v = ctl[no] ? (P[no]) : (E.extra[no] != null ? E.extra[no] : SPARE[no]); if (v != null && !isNaN(v)) out.push(no + ',' + v); });
    return out.join('\r\n') + '\r\n';
  };
  async function readFile(f) {
    let b; try { b = await f.arrayBuffer(); } catch (e) { const pi = document.getElementById('pinfo'); if (pi) pi.textContent = 'could not read ' + f.name + ' (' + (e.message || e.name) + ')'; return; }
    let t; try { t = new TextDecoder('utf-8', {fatal: true}).decode(b); } catch (e) { t = new TextDecoder('shift_jis').decode(b); }
    const res = loadSy1(t);
    $('pname').textContent = res.name; $('pinfo').textContent = 'ver ' + res.ver + ' / ' + res.applied + ' params' + (res.converted ? ' (converted to ver 113 values)' : '');
  }
  $('file').onchange = e => { if (e.target.files[0]) readFile(e.target.files[0]); e.target.value = ''; };
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files].find(x => /\.sy1$/i.test(x.name)); if (f) readFile(f); });
})();
