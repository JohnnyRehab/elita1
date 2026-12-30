/* Settings window ("Settings" button in the side column): a note about the sound engine and the Key config button. There are no sound options: the sound is the Oxo Synth2 core.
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
`;
  document.head.appendChild(css);
  const dlg = document.createElement('dialog'); dlg.id = 'setdlg';
  dlg.innerHTML = '<div class="th"><span>Settings</span><button type="button" id="setclose">close</button></div><div class="tb">' +
    '<div class="it"><h4>Sound engine</h4><p class="nt" id="setengine"></p></div>' +
    '<div class="it"><h4>Audio check</h4><p class="nt" id="setdiag"></p><p class="nt">Tap a key on the keyboard, then look here. "running" and a peak above 0 while a note sounds mean the engine works; if you still hear nothing, check the media volume of the phone.</p></div>' +
    '<div class="it"><h4>Keyboard</h4><div class="sg"><button type="button" id="setkeys">Key config…</button></div><p class="nt">Choose which PC keys play the notes (all 25 keys), shift the octave, switch patches and stop all notes.</p></div>' +
    '</div>';
  document.body.appendChild(dlg);
  const paint = () => {
    const st = E.engineStatus || {ok: true};
    dlg.querySelector('#setengine').textContent = st.ok ? 'Oxo Synth2 core (MIT, © 2026 Francois Chabloz; see THIRD_PARTY_NOTICES.md): a Synth1 recreation tuned against measured renders of the original. Voices, filters, LFOs, arpeggiator and effects run in one AudioWorklet. There is nothing to choose here.' : 'No sound: ' + st.reason + '. The panel works, but no audio is produced. Please use a current Chrome, Edge, Firefox or Safari.';
  };
  let tm = 0;
  const diag = () => {
    const c = E.engine && E.engine.core, i = c && c.info ? c.info() : null, el = dlg.querySelector('#setdiag');
    el.textContent = !i ? 'n/a' : 'audio: ' + i.state + (i.rate ? ' / ' + i.rate + ' Hz' : '') + ' / core ready: ' + (i.ready ? 'yes' : 'no') + ' / secure page (https): ' + (i.secure ? 'yes' : 'NO') + ' / AudioWorklet: ' + (i.worklet ? 'yes' : 'NO') + ' / output peak: ' + (i.peak == null ? '-' : i.peak.toFixed(3)) + (E.engineStatus && !E.engineStatus.ok ? ' / ' + E.engineStatus.reason : '');
  };
  dlg.addEventListener('close', () => clearInterval(tm));
  dlg.querySelector('.tb').onclick = e => { if (e.target.closest('#setkeys')) { dlg.close(); if (E.keyconfig) E.keyconfig.open(); } };
  dlg.querySelector('#setclose').onclick = () => dlg.close();
  const tools = document.querySelector('#side .tools');
  if (tools) { const b = document.createElement('button'); b.type = 'button'; b.id = 'pset'; b.textContent = 'Settings'; b.title = 'settings: sound engine note, keyboard'; tools.appendChild(b); b.onclick = () => { paint(); diag(); clearInterval(tm); tm = setInterval(diag, 500); dlg.showModal(); }; }
})();
