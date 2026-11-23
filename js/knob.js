/* ELITA-1 built-in knob (SVG). Drawn after the NexusUI Dial that earlier versions used (see THIRD_PARTY_NOTICES.md): a dark disc, a pie that fills from the top in both directions, an accent line and screw.
   Interaction is the same as before: drag up/down (relative; the whole range takes one knob height of travel). Wheel / double-click are handled by js/ui.js.
   ELITA_KNOB.create(parent, {size, min, max, value}) -> {value (get/set, set also fires 'change'), on('change', fn), colorize('accent'|'fill', color), element, destroy()} */
(function () {
  const NS = 'http://www.w3.org/2000/svg', el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const arc = (cx, cy, r, a0, a1) => {   // same arc as the NexusUI Dial: angles in radians, y up; from a1 back to a0, counter-clockwise on screen
    const p = (r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)], s = p(r, a1), e = p(r, a0);
    return 'M ' + s[0] + ' ' + s[1] + ' A ' + r + ' ' + r + ' 0 0 0 ' + e[0] + ' ' + e[1];
  };
  const clip = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function create(parent, o) {
    const size = o.size, min = o.min, max = o.max, c = size / 2, R = size / 2 - size / 40, sw = size / 20, PI = Math.PI;
    const svg = el('svg', {width: size, height: size, viewBox: '0 0 ' + size + ' ' + size}); svg.style.display = 'block'; svg.style.touchAction = 'none';
    const bg = el('circle', {cx: c, cy: c, r: R}), h1 = el('path', {fill: 'none', 'stroke-width': sw}), h2 = el('path', {fill: 'none', 'stroke-width': sw}),
      f1 = el('path', {'fill-opacity': .3}), f2 = el('path', {'fill-opacity': .3}), ln = el('path', {'stroke-width': sw}), screw = el('circle', {cx: c, cy: c, r: size / 12});
    [bg, h1, h2, f1, f2, ln, screw].forEach(e => svg.appendChild(e)); parent.appendChild(svg);
    const subs = []; let val = clip(Math.round(o.value), min, max), nv = (val - min) / (max - min);
    const col = {accent: '#ff4a36', fill: '#2b2b2b'};
    const paint = () => {
      const n = (val - min) / (max - min);
      const e1 = clip(PI * 1.5 + (n / .5) * (PI * .5 - PI * 1.5), PI * .5, PI * 1.5), e2 = clip(PI * 2.5 + ((n - .5) / .5) * (PI * 1.5 - PI * 2.5), PI * 1.5, PI * 2.5);
      const p1 = arc(c, c, R, PI * 1.5, e1), p2 = arc(c, c, R, PI * 2.5, e2), a = n <= .5 ? e1 : e2;
      h1.setAttribute('d', p1); h2.setAttribute('d', p2); f1.setAttribute('d', p1 + ' L ' + c + ' ' + c); f2.setAttribute('d', p2 + ' L ' + c + ' ' + c);
      ln.setAttribute('d', 'M ' + c + ' ' + c + ' L ' + (c + Math.cos(a) * size / 2) + ' ' + (c - Math.sin(a) * size / 2));
    };
    const colors = () => { bg.setAttribute('fill', col.fill); [screw, f1, f2].forEach(e => e.setAttribute('fill', col.accent)); [h1, h2, ln].forEach(e => e.setAttribute('stroke', col.accent)); };
    const fire = () => subs.forEach(f => f(val));
    const api = {
      element: svg,
      get value() { return val; },
      set value(v) { v = clip(Math.round(+v), min, max); nv = (v - min) / (max - min); if (v !== val) { val = v; paint(); } fire(); },
      on(ev, f) { if (ev === 'change') subs.push(f); return api; },
      colorize(k, v) { if (k in col) { col[k] = v; colors(); } },
      destroy() { svg.remove(); subs.length = 0; }
    };
    let drag = null;
    svg.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = {id: e.pointerId, y: e.clientY}; nv = (val - min) / (max - min); try { svg.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    svg.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      nv = clip(nv + (drag.y - e.clientY) / size, 0, 1); drag.y = e.clientY;      // relative: the whole range = one knob height of travel (as the NexusUI dial did)
      const v = Math.round(min + nv * (max - min)); if (v !== val) { val = v; paint(); fire(); }
    });
    const end = e => { if (drag && e.pointerId === drag.id) drag = null; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    paint(); colors();
    return api;
  }
  window.ELITA_KNOB = {create};
})();
