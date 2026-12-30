# ELITA-1

[日本語](README.md) | **English**

> **Please read: important notices**
> - **ELITA-1 is not an official Synth1 product.** "Synth1" is the product name of Ichiro Toda (Daichi's Lab). This is an unofficial project with no connection to its author or distributor, and it contains no Synth1 code, images or patches.
> - **The sound engine uses [Oxo Synth2](https://github.com/chab/oxo_synth2) (MIT License, © 2026 Francois Chabloz).** This project is not affiliated with the author of Oxo Synth2 and is not endorsed by them. The copyright notice and the full license text are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [core/NOTICE-OxoSynth2.md](core/NOTICE-OxoSynth2.md).

A free synthesizer for auditioning Synth1 patches (`.sy1`) in the browser.
The panel is plain HTML / SVG / CSS; the sound is the Oxo Synth2 engine (C++ compiled to WebAssembly).

**Current version: ver 0.6.6 (experimental)** / what changed: [history.en.md](history.en.md) (Japanese: [history.md](history.md))

> It aims to get close to Synth1, but it has not been compared with the real thing yet and will not sound identical.
> If the browser does not support AudioWorklet / WebAssembly, there is no sound (the console says why).

![ELITA-1](docs/screenshot.png)

The left side is the synth panel (knobs, keyboard, waveform). The right side has the buttons (Settings / Theme / Export) and the sequencer.

| Theme | MIDI input |
| --- | --- |
| ![Theme](docs/theme.png) | ![MIDI input](docs/midi.png) |

| Sequencer (MML) | Sequencer (MIDI file) |
| --- | --- |
| ![MML](docs/seq-mml.png) | ![MIDI file](docs/seq-midi.png) |

![Key config](docs/keyconfig.png)


## Features

- Synth1-style panel (Oscillators / LFO / Amplifier / Filter / Arpeggiator / Effect / EQ・Pan / Tempo Delay / Chorus / Voice)
- Polyphonic (mono / legato, portamento, unison)
- Load `.sy1` patches (one file, or a folder) and export them
- Play with the on-screen keyboard, the PC keyboard, or a MIDI device
- **Sequencer** (MML, and one track of a MIDI file)
- 4 colour themes, output waveform, in-page update history
- The only sound engine is the Oxo Synth2 core (C++ → Wasm). See [core/README.md](core/README.md)

## How to use

### Start

No build is needed. Open it through a simple server (opening with `file://` does not work in some browsers).

```bash
cd elita1
python3 -m http.server 8000
# open http://localhost:8000/ in the browser
```

Everything is bundled, so it works offline.
Click the page once or press a key to start the sound (browser autoplay rules).

### Play

| Action | Result |
| --- | --- |
| Click the on-screen keyboard | Play a note |
| `A W S E D F T G Y H U J K O L P` | Keyboard (default; can be changed) |
| `Z` / `X` (or the `<` `>` buttons) | Octave down / up |
| `↑` / `↓` | Next / previous patch |

While Settings or another window is open, the PC keys do not play.

### Patches

- Load one with the `file` button, or drop a `.sy1` on the page.
- At start, patch 1 of the 32 built-in patches (Glass Needle) is selected.
- `folder…` picks a folder of `.sy1` files (top level only, sorted by name).
- Switch with `↑` / `↓`, the ▲▼ buttons, or by clicking the patch display (LCD) to choose from a list.

### Export (save `.sy1`)

The "Export" button (top right) saves the current panel as `NAME.sy1`.

- The format is the same as Synth1's (`ver=113`, #0–#98).
- Patch and file names are ASCII only (other characters become `_`).
- Loading and re-exporting the 128 factory patches gives identical values. Loading an exported file in the real Synth1 has not been checked.

### Knobs

- Drag up/down to change; mouse wheel ±1 (Shift ±8)
- Double-click to reset to the default
- Click an Effect / Delay / Chorus type to open a list

### Sequencer

Always shown on the right. It plays with the panel's sound (the arpeggiator does not split its notes).

- **MML tab**: write MML, then Play / Stop. With Loop on, it repeats from the end. "Examples" loads samples (Strings / Lead / Bass / Piano / Pluck / Drums and more). "?" opens a quick syntax list.
- **MIDI file tab**: "Open .mid" loads a Standard MIDI File (format 0 / 1). Pick **one track** from the list, then Play.
  - The list shows name, channel, note count and range (drums are marked `[drum]`).
  - If a track holds several channels, narrow it down with Channel.
  - BPM from file: on = the file's tempo; off = the BPM box.
  - Pitch bend: off by default.
  - Not read: CC, program change, SysEx. Not supported: SMPTE, format 2, files over 4 MB.
- Files are read inside the page and are never sent anywhere.
- How to write MML: [docs/mml.en.md](docs/mml.en.md) (Japanese: [docs/mml.md](docs/mml.md))

### MIDI input

The "MIDI ●" button next to the patch display opens the settings (Chrome / Edge only; Safari has no Web MIDI). The first time, the browser asks for MIDI permission.

- **device / channel**: choose the input device, and OMNI or 1–16.
- **pitch-bend range**: ±1–±24 semitones. **velocity → amp**: velocity controls volume.
- **clock → BPM sync**: derives BPM from MIDI clock and shows it in the BPM box.
- **CC MAP**: by default CC1 → LFO1 amt, CC74 → filter frq, CC71 → filter res, CC64 → sustain. Right-click a knob → "LEARN CC…", then move a CC on your device.
- Received: notes, velocity, pitch bend, CC, all-notes-off, clock.
- Settings are saved in this browser. To test without a device, run `ELITA.midi.send([0x90,60,100])` in the console.

To play from a sequencer web app in another tab, create a virtual MIDI port (macOS: "IAC Driver"; Windows: loopMIDI, etc.) and choose it on both sides.
To play from Strudel, see [STRUDEL_BRIDGE.md](STRUDEL_BRIDGE.md) (Japanese).

### Key config (PC key mapping)

Open "Key config…" in Settings.

- Assign any key to the 25 notes, octave down / up, next / previous patch, and all notes off.
- Click a key on the diagram (or a function row), then press the PC key you want. `Esc` cancels; `Delete` / `Backspace` clears.
- Presets: ELITA (default) / DAW style. "reset to default" restores the default.
- "export .json" / "import .json" save and share it. The mapping is saved in this browser and sent nowhere.
- Keys are identified by physical key, so keyboard layout and the Japanese IME state do not matter.

### Theme (colours)

The "Theme" button (top right) opens the colour window.

- 4 built-in themes: Classic / Dark / Midnight / Light. Click to switch at once.
- About 30 colours can be changed one by one with a colour picker; "export .json" / "import .json" share them.
- Settings are saved in this browser and sent nowhere.
- To add your own theme, write `:root[data-theme="name"]{ ... }` in `css/themes.css` and add the name to `THEMES` in `js/theme.js`.

## Structure

```
elita1/
├── index.html          main page (panel, keyboard, waveform, sequencer)
├── core/               C++ DSP core (Oxo Synth2's `oxo/` plus glue code), build scripts, tests
├── css/                style / compact / layout (page layout) / seq (sequencer) / themes (colours), etc.
├── patches/            32 built-in patches (newly made for ELITA-1; see `patches/README.md`)
├── docs/               screenshots and the MML guide (mml.md / mml.en.md)
├── img/                icon (e1.png) and waveform icons
└── js/
    ├── loader.js       checks browser support, loads the scripts in order
    ├── core/           browser side of the Wasm core (core-engine.js, core-worklet.js, oxo_core.wasm)
    ├── ui.js, knob.js  panel and knobs
    ├── keys.js, keymap.js, keyconfig.js   keyboard and PC key mapping
    ├── patches.js      folder choice and patch switching
    ├── midi.js         MIDI input
    ├── mml.js          MML player
    ├── smf.js          MIDI file parser
    ├── seq.js          sequencer panel and playback
    ├── export.js       Export (.sy1 saving)
    ├── theme.js, settings.js, history.js, scope.js, bpm.js   themes, settings, history, waveform, BPM
    └── bridge.js       receiver for Strudel (STRUDEL_BRIDGE.md)
```

### How it works

The panel (`ui.js`) manages every knob by its Synth1 parameter number (0–98) and exposes `window.ELITA`.

```js
ELITA.params          // current values { number: value }
ELITA.setValue(no, v) // set a value and tell the engine
ELITA.loadSy1(text)   // load .sy1 text
ELITA.exportSy1()     // current state as .sy1 text
ELITA.mml.play(text)  // play MML (ELITA.mml.stop() stops it)
```

The sound comes only from the C++ / Wasm core, running inside one AudioWorklet. Voices, portamento, unison, the arpeggiator and the effects are all inside the core. The voice count follows the patch's poly value (up to 32); unison is up to 8.

Signal flow:

```
[OSC1 | OSC2 | RING | SYNC | NOISE | SUB] → Filter (+Filter Env) → Sat → Amp (+Amp Env) → voice sum
  → Master → EQ → Chorus → Delay → Pan → Limiter → SoftClip → output
LFO1 / LFO2 (shared by all voices) and the Mod Envelope (per voice) modulate pitch / filter / amp / P/W / FM
```

A `.sy1` file has the patch name on line 1, `color=…` on line 2, `ver=…` on line 3, then `number,value` lines. Missing items get default values.

## Known issues and limits

- It has not been compared with the real Synth1 yet.
- Safari and Firefox are untested (automated tests run on Node and Chromium).
- MIDI input needs a browser with Web MIDI. MIDI output and program change are not supported.
- The page is designed for a desktop screen of about 1368 × 830. It opens on phones, but is not optimised for them.
- The sequencer plays everything with the panel's single sound (no per-part sounds).

## Ideas for later

- Check Safari / Firefox, and compare with recordings of the real Synth1
- Patch switching by MIDI program change, MIDI output
- Spectrum display

## Acknowledgements

ELITA-1 is modelled on the soft synth **Synth1** by Daichi (Ichiro Toda), with respect for its sound and design. Synth1 official page: [Daichi's Lab – Synth1](https://daichilab.sakura.ne.jp/softsynth/index.html). The same acknowledgement and link are also shown at the bottom of the screen (the footer).

## Libraries used

- **Sound engine: [Oxo Synth2](https://github.com/chab/oxo_synth2) (MIT License, © 2026 Francois Chabloz).** Its `EngineCore/` is bundled in `core/oxo/` (the only change: two `std::mutex` uses removed) and connected to the AudioWorklet by `core/oxo_core.cpp`. The Wasm is built with zig, which includes libc++
- NexusUI 2.1.6 (MIT License): its code is no longer bundled since ver 0.6.4. `js/knob.js` was written after the NexusUI Dial's drawing, so only the permission notice is kept in THIRD_PARTY_NOTICES.md
- [destyle.css](https://github.com/nicolas-cusan/destyle.css) 2.0.2 (MIT License)

The copyright notices and full license texts of these are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License and notes

- **The ELITA-1 code and documentation are under the MIT License** ([LICENSE](LICENSE)). The bundled third-party code follows its own licenses ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), `core/oxo/LICENSE-OxoSynth2`, `core/NOTICE-OxoSynth2.md`, `core/licenses-wasm/`). Keep these files when you redistribute.
- **The rights to Synth1 patches (`.sy1`) belong to their authors.** Do not include them in the repository or redistribute them without permission. The only patches here are the 32 built-in ones written for ELITA-1 (`patches/`) and two for its own tests (`core/tests/patches/`); no Synth1 bank or third-party patch is included.
- **The names and icons of Oxo Synth2 are not covered by the MIT License** (per Oxo's README). ELITA-1 does not use them. The code is bundled under the MIT conditions (keep the copyright notice and the permission text); ELITA-1 has no relation to Oxo Music.
- **Clean-room rule:** Synth1 is studied only through its audio output and its published interface (such as the `.sy1` format). Never disassemble the original binary or copy its screen images. Oxo says it is built under the same rule.
- "Synth1" is the product name of its author (Ichiro Toda). This project is unofficial and has no relation to the author or distributor.
- `img/e1.png` is the icon made for this project. It is not covered by the MIT License; if you reuse it, follow the author's wishes. `img/e1.png` and `img/triangle.svg` carry embedded content credentials (C2PA) showing that Claude (Anthropic) took part in making them.
