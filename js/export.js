/* "Export" button (side column, next to Settings and Theme): saves the current panel as a Synth1 .sy1 patch file (NAME.sy1, ASCII name).
   The file is only created in this page and saved on this computer; nothing is sent anywhere. Console: ELITA.exportSy1('name') returns the text. */
(function () {
  const E = window.ELITA, $ = id => document.getElementById(id), tools = document.querySelector('#side .tools');
  if (!tools) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'pexp'; b.textContent = 'Export'; b.title = 'save the current panel as a Synth1 .sy1 patch';
  tools.appendChild(b);
  b.onclick = () => {
    const cur = $('pname').textContent.replace(/[^\x20-\x7e]/g, '_').trim() || 'patch';
    const name = prompt('Patch name (saved as NAME.sy1; ASCII only)', cur); if (name === null) return;
    const nm = name.replace(/[^\x20-\x7e]/g, '_').trim() || 'patch', text = E.exportSy1(nm);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'text/plain'}));
    a.download = nm.replace(/[\\/:*?"<>|]/g, '_') + '.sy1'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $('pname').textContent = nm; $('pinfo').textContent = 'exported ' + a.download;
  };
})();
