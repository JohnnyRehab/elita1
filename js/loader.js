/* ELITA-1 boot loader: checks that the browser can run the sound engine and writes the script tags (in order, synchronously).
   v0.6.0: the sound engine is the Oxo Synth2 core (js/core, Wasm in one AudioWorklet) and nothing else: there is no fallback engine.
   If the browser cannot run it (no AudioWorklet / WebAssembly / bulk memory), the page still opens, but it makes no sound and says so in the console (and in Settings).
   window.ELITA_BOOT = {active: 'core', unsupported: '' | reason}  (ELITA itself is created later by ui.js). */
(function () {
  const can = () => {                                           // what js/core needs: AudioWorklet, WebAssembly and bulk memory (the module is built with -mcpu=generic+bulk_memory, no SIMD)
    if (typeof AudioWorkletNode === 'undefined' || typeof WebAssembly === 'undefined') return 'AudioWorklet / WebAssembly are not available';
    const ok = bytes => { try { return WebAssembly.validate(new Uint8Array(bytes)); } catch (e) { return false; } };
    if (!ok([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 5, 3, 1, 0, 1, 10, 14, 1, 12, 0, 65, 0, 65, 0, 65, 0, 252, 10, 0, 0, 11])) return 'WebAssembly bulk memory is not available';
    return '';
  };
  const unsupported = can();
  window.ELITA_BOOT = {active: 'core', unsupported};
  if (unsupported) console.error('[ELITA] No sound: this browser cannot run the sound engine (' + unsupported + '). The panel works, but no audio will be produced. Please use a current Chrome, Edge, Firefox or Safari.');
  let nx = false; try { nx = localStorage.getItem('elita.knobStyle') === 'nexus'; } catch (e) {}   // NexusUI.js is loaded at start only when Settings > Knob style says so (otherwise on demand)
  const files = [].concat(nx ? ['NexusUI.js'] : [], ['knob.js', 'ui.js', 'bpm.js', 'core/core-engine.js',
    'keymap.js', 'keys.js', 'voiceind.js', 'patches.js', 'scope.js', 'params.js', 'history.js', 'mml.js', 'log.js', 'midi.js', 'theme.js', 'settings.js', 'keyconfig.js']);
  const base = (document.currentScript && document.currentScript.src || location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'js/').replace(/[^/]*$/, '');
  files.forEach(f => document.write('<script src="' + base + f + '"><\/script>'));
})();
