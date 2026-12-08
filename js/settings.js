/* Settings window ("settings" button under Patch Parameters): a note about the sound engine and the Key config button. There are no sound options: the sound is the Oxo Synth2 core.
   If the core cannot run, the note says why (ELITA.engineStatus, set by js/loader.js / js/core/core-engine.js). */
(function () {
  const E = window.ELITA;
  const css = document.createElement('style');
  css.textContent = `#setdlg{ width:min(540px,94vw); max-height:86vh; padding:0; border:1px solid var(--dk); background:var(--bg); color:var(--ink); font:12px/1.4 "Hiragino Sans","Yu Gothic UI",system-ui,sans-serif; }
  #setdlg::backdrop{ background:rgba(0,0,0,.45); }
  #setdlg .th{ display:flex; justify-content:space-between; align-items:center; padding:4px 8px; background:var(--hd); border-bottom:1px solid var(--dk); font-weight:700; font-size:13px; }
  #setdlg .tb{ padding:6px 12px 10px; overflow:auto; max-height:calc(86vh - 80px); }
  #setdlg button{ background:var(--dk); color:var(--on-dk); font:700 11px inherit; padding:3px 10px; border-radius:3px; box-shadow:inset 0 -2px 0 var(--dk-sh); cursor:pointer; }
  #setdlg .it{ padding:6px 0 7px; border-bottom:1px solid var(--dk); }
  #setdlg .it:last-child{ border-bottom:0; }
  #setdlg .it h4{ margin:0 0 3px; font-size:12px; }
  #setdlg .sg{ display:flex; gap:4px; flex-wrap:wrap; }
  #setdlg .sg button.cur{ background:var(--hi); color:var(--hi-fg); box-shadow:inset 0 -2px 0 rgba(0,0,0,.25); }
  #setdlg .nt{ margin:4px 0 0; font-size:11px; opacity:.8; }
  #plist .tools button#pset{ background:var(--dk); }`;
  document.head.appendChild(css);
  const dlg = document.createElement('dialog'); dlg.id = 'setdlg';
  dlg.innerHTML = '<div class="th"><span>Settings</span><button type="button" id="setclose">close</button></div><div class="tb">' +
    '<div class="it"><h4>Sound engine</h4><p class="nt" id="setengine"></p></div>' +
    '<div class="it"><h4>Patch Parameters position</h4><div class="sg" id="setside"><button type="button" data-ps="l">Left</button><button type="button" data-ps="r">Right</button><button type="button" data-ps="b">Below</button></div><p class="nt">Where the Patch Parameters list sits: left or right of the main panel, or below it. On a phone or tablet, Left keeps the list at the start of the page, and Below removes the need to scroll sideways.</p></div>' +
    '<div class="it"><h4>Narrow screens</h4><div class="sg" id="setfold"><button type="button" data-fn="1">Start folded</button><button type="button" data-fn="0">Start open</button></div><p class="nt">On a screen or window narrower than 1000 px, the Patch Parameters list starts folded into a slim strip (＋ opens it again). Takes effect the next time the page is opened.</p></div>' +
    '<div class="it"><h4>Value box focus</h4><div class="sg" id="setvf"><button type="button" data-vf="click">Click only</button><button type="button" data-vf="always">Always</button></div><p class="nt">Click only: dragging a value box in Patch Parameters does not take keyboard focus, so the PC keys keep playing while you drag and afterwards; click a box without moving to type a number. Always: the box takes focus as soon as you press it (the earlier behaviour; the PC keys then stop playing until you click elsewhere).</p></div>' +
    '<div class="it"><h4>Mouse wheel on values</h4><div class="sg" id="setwh"><button type="button" data-wh="0">Off</button><button type="button" data-wh="1">On</button></div><p class="nt">On: point at a value box in Patch Parameters and turn the wheel to change it (one notch = 1, Shift = 8; wheel up = larger). No focus is needed, so the PC keys keep playing. While On, the wheel over a value box no longer scrolls the list; scroll with the pointer on a label or the scroll bar.</p></div>' +
    '<div class="it"><h4>Value drag</h4><div class="sg" id="setdrag"><button type="button" data-dm="h">Left / right ↔</button><button type="button" data-dm="v">Up / down ↕</button><button type="button" data-dm="off">Off</button></div><p class="nt">Drag on a value box in Patch Parameters to change it (right or up = larger). Hold Shift for coarse steps. A plain click still lets you type.</p></div>' +
    '<div class="it"><h4>Keyboard</h4><div class="sg"><button type="button" id="setkeys">Key config…</button></div><p class="nt">Choose which PC keys play the notes (all 25 keys), shift the octave, switch patches and stop all notes.</p></div>' +
    '</div>';
  document.body.appendChild(dlg);
  const paint = () => {
    const st = E.engineStatus || {ok: true};
    dlg.querySelector('#setengine').textContent = st.ok ? 'Oxo Synth2 core (MIT, © 2026 Francois Chabloz; see THIRD_PARTY_NOTICES.md): a Synth1 recreation tuned against measured renders of the original. Voices, filters, LFOs, arpeggiator and effects run in one AudioWorklet. There is nothing to choose here.' : 'No sound: ' + st.reason + '. The panel works, but no audio is produced. Please use a current Chrome, Edge, Firefox or Safari.';
  };
  const paintFold = () => dlg.querySelectorAll('#setfold button').forEach(x => x.classList.toggle('cur', (x.dataset.fn === '1') === E.foldNarrow));
  const paintVf = () => dlg.querySelectorAll('#setvf button').forEach(x => x.classList.toggle('cur', x.dataset.vf === E.dragFocus));
  const paintWh = () => dlg.querySelectorAll('#setwh button').forEach(x => x.classList.toggle('cur', (x.dataset.wh === '1') === E.wheelEdit));
  const paintSide = () => dlg.querySelectorAll('#setside button').forEach(x => x.classList.toggle('cur', x.dataset.ps === E.plistSide));
  const paintDrag = () => dlg.querySelectorAll('#setdrag button').forEach(x => x.classList.toggle('cur', x.dataset.dm === E.dragMode));
  dlg.querySelector('.tb').onclick = e => { const vf = e.target.closest('#setvf button'); if (vf && E.setDragFocus) { E.setDragFocus(vf.dataset.vf); paintVf(); return; }
    const wh = e.target.closest('#setwh button'); if (wh && E.setWheelEdit) { E.setWheelEdit(wh.dataset.wh === '1'); paintWh(); return; }
    const fd = e.target.closest('#setfold button'); if (fd && E.setFoldNarrow) { E.setFoldNarrow(fd.dataset.fn === '1'); paintFold(); return; }
    const sd = e.target.closest('#setside button'); if (sd && E.setPlistSide) { E.setPlistSide(sd.dataset.ps); paintSide(); return; }
    const d = e.target.closest('#setdrag button'); if (d && E.setDragMode) { E.setDragMode(d.dataset.dm); paintDrag(); return; }
    if (e.target.closest('#setkeys')) { dlg.close(); if (E.keyconfig) E.keyconfig.open(); } };
  dlg.querySelector('#setclose').onclick = () => dlg.close();
  const tools = document.querySelector('#plist .tools');
  if (tools) { const b = document.createElement('button'); b.type = 'button'; b.id = 'pset'; b.textContent = 'settings'; b.title = 'settings: Patch Parameters position, value drag direction, sound engine note, keyboard'; tools.appendChild(b); b.onclick = () => { paint(); paintDrag(); paintSide(); paintFold(); paintVf(); paintWh(); dlg.showModal(); }; }
})();
