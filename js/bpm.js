/* ELITA-1 tempo box (#bpm): whole numbers 40..300, used by the core for LFO tempo-sync, the delay time and the arpeggiator. ELITA.setBpm(v) / ELITA.bpm().
   The value lives in ELITA.core.BPM; changes are sent to the sound engine through ELITA.engine.refresh() (js/core/core-engine.js). */
(function () {
const E = window.ELITA, S = (E.core = E.core || {});
S.BPM = S.BPM || 120;
const b = document.getElementById('bpm');
const set = v => { v = Math.max(40, Math.min(300, parseInt(v, 10) || 120)); S.BPM = v; if (E.engine && E.engine.refresh) E.engine.refresh(); return v; };
if (b) {
  const clean = s => String(s).normalize('NFKC').replace(/[^0-9]/g, '');
  b.addEventListener('beforeinput', ev => { if (ev.data && !ev.isComposing && clean(ev.data) !== ev.data) ev.preventDefault(); });   // letters, signs and '.' never get in
  b.addEventListener('input', () => { const c = clean(b.value); if (c !== b.value) b.value = c; if (c) set(c); });
  b.addEventListener('blur', () => { b.value = set(b.value || S.BPM); });                   // empty / out of range -> back to a valid value
  b.addEventListener('keydown', ev => { if (ev.key === 'Enter') b.blur(); else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); b.value = set((parseInt(b.value, 10) || S.BPM) + (ev.key === 'ArrowUp' ? 1 : -1) * (ev.shiftKey ? 10 : 1)); } ev.stopPropagation(); });
  b.addEventListener('focus', () => b.select());
}
E.setBpm = v => { v = set(v); if (b) b.value = v; };
E.bpm = () => S.BPM;
})();
