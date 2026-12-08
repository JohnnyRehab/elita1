/* Text list of every patch parameter, next to the panel. Follows the panel live (ELITA.params / ELITA.onChange); each value is also a text box:
   type a number and press Enter (or leave the box) to change the parameter; ↑/↓ = ±1 (Shift ±8); Esc = cancel. The － button in the header folds the list into a slim strip (＋ opens it again; not saved).
   Drag on a value box to change it (direction chosen in Settings: left-right / up-down / off; Shift = coarse). */
(function () {
  const E = window.ELITA, $ = id => document.getElementById(id), box = $('plist');
  const onoff = ['off', 'on'];
  const W1 = {0: 'sine', 1: 'saw', 2: 'pulse', 3: 'tri'}, W2 = {0: '(none)', 1: 'saw', 2: 'pulse', 3: 'tri', 4: 'noise'};
  const LD = ['none', 'osc2', 'osc1,2', 'filter', 'amp', 'p/w', 'FM', 'pan'], LT = ['saw↓', 'tri', 'pulse', 's&h', 'rnd', 'sine'];
  const FT = ['LP12', 'LP24', 'HP12', 'BP12', 'LPDL'], FX = ['a.d.1', 'a.d.2', 'd.d.', 'deci.', 'r.m.', 'comp.', 'ph.1', 'ph.2', 'ph.3', 'ph.4'];
  const T = a => v => a[v];
  // [no, label, decoder?]   section → optional sub-groups
  const SEC = [
    ['Oscillators', [
      ['OSC 1', [[0, 'wave', v => W1[v]], [76, 'det'], [45, 'FM'], [95, 'sub'], [96, 'sub wave', v => ({0: 'sine', 1: 'tri', 2: 'saw', 3: 'pulse'})[v]], [97, 'sub oct', T(['0oct', '-1oct'])]]],
      ['OSC 2', [[1, 'wave', v => W2[v]], [2, 'pitch'], [3, 'fine'], [7, 'ring', T(onoff)], [6, 'sync', T(onoff)], [4, 'track', T(onoff)]]],
      ['Mix / Mod', [[9, 'key shift'], [5, 'mix'], [8, 'p/w'], [91, 'phase'], [72, 'tune'], [10, 'm.env', T(onoff)], [12, 'm.env A'], [13, 'm.env D'], [11, 'm.env amt'], [71, 'm.env dest', T(['osc2', 'FM', 'p/w'])]]]]],
    ['LFO', [
      ['LFO 1', [[57, 'on', T(onoff)], [42, 'type', T(LT)], [41, 'dest', T(LD)], [43, 'spd'], [44, 'amt'], [67, 'tempo sync', T(onoff)], [68, 'key sync', T(onoff)]]],
      ['LFO 2', [[58, 'on', T(onoff)], [47, 'type', T(LT)], [46, 'dest', T(LD)], [48, 'spd'], [49, 'amt'], [69, 'tempo sync', T(onoff)], [70, 'key sync', T(onoff)]]]]],
    ['Amplifier', [['', [[25, 'A'], [26, 'D'], [27, 'S'], [28, 'R'], [29, 'gain'], [30, 'vel']]]]],
    ['Filter', [['', [[15, 'A'], [16, 'D'], [17, 'S'], [18, 'R'], [21, 'amt'], [19, 'frq'], [20, 'res'], [23, 'sat'], [22, 'trk'], [24, 'vel', T(onoff)], [14, 'type', T(FT)]]]]],
    ['Arpeggiator', [['', [[59, 'on', T(onoff)], [31, 'type', v => ({1: 'up', 2: 'down', 3: 'up/down', 4: 'random'}[v] || v)], [32, 'range', v => (+v + 1) + 'oct'], [33, 'beat', v => { const i = v > 18 ? Math.round(v / 127 * 18) : v, b = [4, 3, 2, 1.5, 1.3333, 1, 0.75, 0.6667, 0.5, 0.375, 0.3333, 0.25, 0.1875, 0.1667, 0.125, 0.09375, 0.08333, 0.0625, 0.04167][i]; return v + (v > 18 ? ' → ' + i : '') + ' (' + +(b).toFixed(3) + ' beat)'; }], [34, 'gate']]]]],
    ['Effect', [['', [[77, 'on', T(onoff)], [78, 'type', T(FX)], [79, 'ctl1'], [80, 'ctl2'], [81, 'level']]]]],
    ['Equalizer / Pan', [['', [[61, 'freq'], [62, 'level'], [63, 'Q'], [60, 'tone'], [90, 'L-R']]]]],
    ['Tempo Delay', [['', [[65, 'on', T(onoff)], [82, 'type', T(['ST', 'X', 'PP'])], [35, 'time'], [83, 'sprd'], [36, 'fdbk'], [98, 'tone'], [37, 'd/w']]]]],
    ['Chorus / Flanger', [['', [[66, 'on', T(onoff)], [64, 'type', v => 'x' + v], [52, 'time'], [53, 'deph'], [54, 'rate'], [55, 'fdbk'], [56, 'levl']]]]],
    ['Voice', [['', [[38, 'mode', T(['poly', 'mono', 'legato'])], [94, 'poly'], [73, 'unison', T(onoff)], [93, 'unison num', v => (E.engine && v > E.engine.unisonMax && E.params[73]) ? 'clamped → ' + E.engine.unisonMax : null], [75, 'unison det'], [92, 'unison phase'], [84, 'unison sprd'], [85, 'unison pitch'], [39, 'porta'], [74, 'porta auto', T(onoff)]]]]],
    ['Other', [['', [[40, 'pb range'], [50, 'midi sens 1'], [51, 'midi sens 2'], [86, 'midi 86'], [87, 'midi 87'], [88, 'midi 88'], [89, 'midi 89'], ['vol', 'master vol']]]]]
  ];
  box.innerHTML = '<div class="ph"><span>Patch Parameters</span><span class="phr"><small id="pcount"></small><button type="button" class="pm" id="pcol" aria-expanded="true" aria-label="collapse Patch Parameters" title="collapse">\uFF0D</button></span></div>' +
    '<div class="pn"><b id="pn1">Init patch</b><span id="pn2">&nbsp;</span></div>' +
    '<div class="tools"><label><input type="checkbox" id="onlych"> changed only</label><button type="button" id="pexp" title="save the current panel as a Synth1 .sy1 patch">export .sy1</button></div>' +
    '<div class="scroll" id="pscroll"></div>' +
    '<div class="foot"><span><i class="sw1" style="background:var(--led)"></i>changed from default</span><span style="opacity:.6">– not used = engine ignores it</span></div>' +
    '<div class="foot dgf"><span id="dghint"></span></div>' +
    '<div class="strip"><button type="button" class="pm" id="pexpd" aria-expanded="false" aria-label="expand Patch Parameters" title="expand">\uFF0B</button><span class="vt">Patch Parameters</span><span class="chip" id="pchip" title="changed from default"></span></div>';
  // allowed range per parameter: ELITA.range(no) (js/ui.js: the control's range cut down to the core's, see ELITA.coreRange). Typed and dragged values are clamped to it.
  const rng = no => E.range(no);
  // drag-to-edit: E.dragMode = 'h' (left-right, right = up) | 'v' (up-down, up = up) | 'off'. Saved in localStorage (optional).
  let dm = 'h'; try { const s = localStorage.getItem('elita.dragMode'); if (s === 'h' || s === 'v' || s === 'off') dm = s; } catch (e) {}
  E.dragMode = dm;
  // E.dragFocus = 'click' (default: dragging a value box does not take keyboard focus, so the PC keys keep playing; a click without movement focuses it for typing) | 'always' (the box takes focus on press, as before).
  // E.wheelEdit = false (default) | true (the mouse wheel over a value box changes it; Shift = coarse). Both saved in localStorage (optional).
  let df = 'click', we = false; try { if (localStorage.getItem('elita.dragFocus') === 'always') df = 'always'; if (localStorage.getItem('elita.wheelEdit') === '1') we = true; } catch (e) {}
  E.dragFocus = df; E.wheelEdit = we;
  E.setDragFocus = m => { if (m !== 'click' && m !== 'always') return; E.dragFocus = m; try { localStorage.setItem('elita.dragFocus', m); } catch (e) {} };
  E.setWheelEdit = on => { E.wheelEdit = !!on; try { localStorage.setItem('elita.wheelEdit', on ? '1' : '0'); } catch (e) {} };
  const HINT = {h: 'drag a value left / right to change it', v: 'drag a value up / down to change it', off: 'drag editing is off (Settings)'};
  E.setDragMode = m => {
    if (m !== 'h' && m !== 'v' && m !== 'off') return;
    E.dragMode = m; try { localStorage.setItem('elita.dragMode', m); } catch (e) {}
    box.classList.remove('dg-h', 'dg-v', 'dg-off'); box.classList.add('dg-' + m);
    const h = $('dghint'); if (h) h.textContent = HINT[m];
    box.querySelectorAll('.vi').forEach(i => i.title = m === 'off' ? '' : HINT[m] + ' (Shift = coarse)');
  };
  function commit(o, inp, text) {
    const t = String(text).trim(), n = /^[-+]?\d+$/.test(t) ? parseInt(t, 10) : NaN;
    if (isNaN(n)) { inp.value = E.params[o.no]; return; }                       // not a number: put the old value back
    const [lo, hi] = rng(o.no), v = Math.max(lo, Math.min(hi, n));
    inp.value = v;
    if (v !== E.params[o.no]) { E.setValue(o.no, v); inp.value = E.params[o.no]; }   // setValue = move the knob + tell the engine (the value may be clamped to the control's range)
  }
  const sc = $('pscroll'), rows = [];
  SEC.forEach(([title, groups]) => {
    const s = document.createElement('section'); s.innerHTML = '<h3>' + title + '</h3>'; sc.append(s);
    groups.forEach(([gt, items]) => {
      if (gt) { const h = document.createElement('h4'); h.textContent = gt; s.append(h); }
      items.forEach(([no, label, dec]) => {
        const r = document.createElement('div'); r.className = 'r';
        r.innerHTML = '<span class="no">' + (no === 'vol' ? '' : '#' + no) + '</span><span class="nm">' + label + '</span><span class="v"><em></em><input class="vi" type="text" inputmode="numeric" spellcheck="false" autocomplete="off" aria-label="' + label + '"><i class="dg" aria-hidden="true"></i></span>';
        s.append(r); const inp = r.querySelector('input'), o = {no, label, dec, r, v: r.lastChild, em: r.querySelector('em'), inp, sec: s, title};
        const neg = rng(no)[0] < 0;                                  // only parameters with a negative range (key shift) accept a minus sign
        inp.maxLength = 3;
        const clean = s => { s = String(s).normalize('NFKC'); return neg ? (s.startsWith('-') ? '-' : '') + s.replace(/[^0-9]/g, '') : s.replace(/[^0-9]/g, ''); };   // NFKC turns full-width digits into plain ones
        inp.addEventListener('beforeinput', e => { if (e.data && !e.isComposing && clean(e.data) !== e.data) e.preventDefault(); });   // letters and symbols never get in
        inp.addEventListener('input', () => { const c = clean(inp.value); if (c !== inp.value) inp.value = c; });                      // safety net for paste / IME
        inp.addEventListener('focus', () => inp.select());
        inp.addEventListener('blur', () => commit(o, inp, inp.value));
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter') { commit(o, inp, inp.value); inp.select(); }
          else if (e.key === 'Escape') { inp.value = E.params[no]; inp.blur(); }
          else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const d = (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 8 : 1); commit(o, inp, (+inp.value || 0) + d); inp.select(); }
          e.stopPropagation();   // keep typing from reaching the piano / patch-switch key handlers
        });
        // drag on the box: past 3 px along the chosen axis the value follows the pointer (a plain click still places the caret as before)
        let ds = null;
        // focus: with dragFocus = 'click' a press does not focus the box (so the PC keys keep playing while you drag or after you let go); it focuses on release only if the pointer did not move
        const noFocus = () => E.dragMode !== 'off' && E.dragFocus === 'click' && document.activeElement !== inp;
        inp.addEventListener('mousedown', e => {
          if (e.button !== 0 || !noFocus()) return;
          e.preventDefault();                                                   // no focus, no caret
          const a = document.activeElement; if (a && a !== document.body && a.blur && box.contains(a)) a.blur();   // a box edited earlier gives up its focus too
        });
        inp.addEventListener('pointerdown', e => {
          if (E.dragMode === 'off' || e.button !== 0) return;
          ds = {id: e.pointerId, x: e.clientX, y: e.clientY, v: +E.params[no] || 0, on: false, fresh: noFocus()};
        });
        inp.addEventListener('pointermove', e => {
          if (!ds || e.pointerId !== ds.id) return;
          const h = E.dragMode === 'h', d = h ? e.clientX - ds.x : ds.y - e.clientY;
          if (!ds.on) { if (Math.abs(d) < 3) return; ds.on = true; try { inp.setPointerCapture(e.pointerId); } catch (x) {} o.r.classList.add('dr'); document.body.classList.add('dragging-' + E.dragMode); getSelection().removeAllRanges(); }
          const [lo, hi] = rng(no), px = (hi - lo) <= 8 ? 14 : 2.5;   // few-step parameters (wave, on/off…) need a longer pull per step
          const k = Math.round(d / (e.shiftKey ? px / 4 : px));       // Shift = 4x coarser
          commit(o, inp, ds.v + k);
          e.preventDefault();
        });
        const end = e => { if (!ds || (e && e.pointerId !== ds.id)) return; const was = ds.on, fresh = ds.fresh; ds = null; o.r.classList.remove('dr'); document.body.classList.remove('dragging-h', 'dragging-v'); if (was) { if (!fresh) inp.select(); } else if (fresh && e && e.type === 'pointerup') inp.focus(); };
        inp.addEventListener('pointerup', end); inp.addEventListener('pointercancel', end); inp.addEventListener('lostpointercapture', end);
        inp.addEventListener('selectstart', e => { if (ds && ds.on) e.preventDefault(); });
        // mouse wheel over the box (Settings > Mouse wheel on values): one notch = 1 step, Shift = 8; small touchpad deltas add up. Needs no focus.
        let acc = 0;
        inp.addEventListener('wheel', e => {
          if (!E.wheelEdit || e.ctrlKey || e.metaKey) return;
          e.preventDefault();
          let d = e.deltaY || e.deltaX; if (e.deltaMode === 1) d *= 40; else if (e.deltaMode === 2) d *= 400;
          acc += d; if (Math.abs(acc) < 50) return;
          const dir = acc < 0 ? 1 : -1; acc = 0;                                   // wheel up = larger
          commit(o, inp, (+E.params[no] || 0) + dir * (e.shiftKey ? 8 : 1));
        }, {passive: false});
        rows.push(o);
      });
    });
  });
  E.setDragMode(E.dragMode);
  // where the list sits: E.plistSide = 'r' (right of the main panel, default) | 'l' (left) | 'b' (below). Saved in localStorage (optional).
  let ps = 'r'; try { const s = localStorage.getItem('elita.plistSide'); if (s === 'l' || s === 'r' || s === 'b') ps = s; } catch (e) {}
  E.plistSide = ps;
  E.setPlistSide = s => {
    if (s !== 'l' && s !== 'r' && s !== 'b') return;
    E.plistSide = s; try { localStorage.setItem('elita.plistSide', s); } catch (e) {}
    const st = $('stage'); if (st) { st.classList.toggle('pleft', s === 'l'); st.classList.toggle('pbelow', s === 'b'); }
  };
  E.setPlistSide(E.plistSide);
  // start with the list folded on a narrow screen (screen or window narrower than 1000 CSS px): E.foldNarrow = true (default) | false. Applies when the page opens. Saved in localStorage (optional).
  let fn = true; try { if (localStorage.getItem('elita.foldNarrow') === '0') fn = false; } catch (e) {}
  E.foldNarrow = fn;
  E.setFoldNarrow = on => { E.foldNarrow = !!on; try { localStorage.setItem('elita.foldNarrow', on ? '1' : '0'); } catch (e) {} };
  E.isNarrow = () => Math.min(window.innerWidth, (window.screen && screen.width) || 1e9) < 1000;
  let q = false, used = null;
  function render() {
    q = false;
    const P = E.params, D = E.defaults; used = used || (E.engine && E.engine.used ? E.engine.used() : null);
    let nch = 0;
    rows.forEach(o => {
      const val = P[o.no]; if (val === undefined) { o.r.classList.add('off'); return; }
      const t = o.dec ? o.dec(val) : null, ch = val !== D[o.no];
      o.em.textContent = t != null ? t : ''; o.em.hidden = t == null;
      if (document.activeElement !== o.inp) o.inp.value = val;
      o.r.classList.toggle('ch', ch); if (ch) nch++;
      o.r.classList.toggle('un', !!used && o.no !== 'vol' && !used.has(+o.no));
    });
    document.querySelectorAll('#plist section').forEach(s => s.classList.toggle('has', !!s.querySelector('.r.ch')));
    document.querySelectorAll('#plist h4').forEach(h => { let n = h.nextElementSibling, any = false; while (n && n.classList.contains('r')) { any = any || n.classList.contains('ch'); n = n.nextElementSibling; } h.classList.toggle('has', any); });
    $('pchip').textContent = nch; $('pchip').hidden = !nch;
    $('pcount').textContent = rows.filter(o => P[o.no] !== undefined).length + ' params / ' + nch + ' changed';
    $('pn1').textContent = $('pname').textContent;
    $('pn2').textContent = ($('pidx').textContent ? $('pidx').textContent + '  ' : '') + ($('pinfo').textContent.startsWith('ver') || /\.sy1/.test($('pinfo').textContent) ? $('pinfo').textContent : '');
  }
  const later = () => { if (!q) { q = true; requestAnimationFrame(render); } };
  const prev = E.onChange; E.onChange = (n, v) => { if (prev) prev(n, v); later(); };
  new MutationObserver(later).observe($('pname'), {childList: true, characterData: true, subtree: true});
  new MutationObserver(later).observe($('pidx'), {childList: true, characterData: true, subtree: true});
  // collapse / expand the whole list into a slim strip (the state itself is not saved; it starts open, or folded on a narrow screen when Settings says so)
  const fold = (on, quiet) => { box.classList.toggle('col', on); $('pcol').setAttribute('aria-expanded', String(!on)); $('pexpd').setAttribute('aria-expanded', String(!on)); if (!quiet) (on ? $('pexpd') : $('pcol')).focus(); };
  $('pcol').onclick = () => fold(true); $('pexpd').onclick = () => fold(false);
  if (E.foldNarrow && E.isNarrow()) fold(true, true);
  $('onlych').onchange = e => box.classList.toggle('onlych', e.target.checked);
  $('pexp').onclick = () => {
    const cur = $('pname').textContent.replace(/[^\x20-\x7e]/g, '_').trim() || 'patch';
    const name = prompt('Patch name (saved as NAME.sy1; ASCII only)', cur); if (name === null) return;
    const nm = name.replace(/[^\x20-\x7e]/g, '_').trim() || 'patch', text = E.exportSy1(nm);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'text/plain'}));
    a.download = nm.replace(/[\\/:*?"<>|]/g, '_') + '.sy1'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $('pname').textContent = nm; $('pinfo').textContent = 'exported ' + a.download;
  };
  const fit = () => { const m = $('main'); if (m) box.style.setProperty('--mainh', m.getBoundingClientRect().height + 'px'); };
  addEventListener('load', () => { fit(); render(); }); addEventListener('resize', fit); setTimeout(() => { fit(); render(); }, 500);
})();
