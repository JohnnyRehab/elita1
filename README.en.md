# ELITA-1

[日本語](README.md) | **English**

> **Please read: important notices**
> - **ELITA-1 is not an official Synth1 product.** "Synth1" is the product name of Ichiro Toda (Daichi's Lab). This is an unofficial project with no connection to its author or distributor, and it contains no Synth1 code, images or patches.
> - **The sound engine uses [Oxo Synth2](https://github.com/chab/oxo_synth2) (MIT License, © 2026 Francois Chabloz).** This project is not affiliated with the author of Oxo Synth2 and is not endorsed by them. The copyright notice and the full license text are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [core/NOTICE-OxoSynth2.md](core/NOTICE-OxoSynth2.md).

A free synthesizer for auditioning Synth1 patches (`.sy1`) in the browser.
The panel is built with plain HTML / SVG / CSS and the sound with the engine of Oxo Synth2 (C++ compiled to WebAssembly).

> **ver 0.6.51 (experimental):** the only sound engine is the engine of [Oxo Synth2](https://github.com/chab/oxo_synth2) (MIT), built from measurements of the real Synth1's output. It aims to get close to Synth1, but it has not been compared with the real thing yet and will not sound identical. ver 0.6.0 removed the old Tone.js engine and its files. If the browser does not support AudioWorklet / WebAssembly, there is no sound and the console says so.

Current version: **ver 0.6.51** (see [history.en.md](history.en.md) for what changed)

![ELITA-1](docs/screenshot.png)

| Theme | MIDI input |
| --- | --- |
| ![Theme (Dark)](docs/theme.png) | ![MIDI input](docs/midi.png) |

"Key config…" in Settings lets you change the PC key assignments (image below).

![Key config](docs/keyconfig.png)


## Features

- A Synth1-style panel (Oscillators / LFO / Amplifier / Filter / Arpeggiator / Effect / EQ·Pan / Tempo Delay / Chorus / Voice). A compact version without the MIDI section
- Polyphony (mono / legato, portamento and unison are supported). The voice count follows the patch's poly value (`#94`), up to 32, and unison goes up to 8 voices
- Loads `.sy1` patches (a single file, or pick a folder and switch with the ↑↓ keys)
- Play with the on-screen keyboard and the PC keyboard (with octave shift). Can also be played from external MIDI devices and sequencers (MIDI input, CC learn, clock sync)
- Oscilloscope display of the output waveform
- **Sound engine**: the **Oxo Synth2 core (C++ compiled to Wasm)**; the whole engine runs in one AudioWorklet. There is no switch and no fallback engine. If the browser does not support AudioWorklet / WebAssembly, the panel works but there is no sound (the console and Settings say so). See [core/README.md](core/README.md) (Japanese)
- **Settings**: value-drag direction, key configuration and a note on the sound engine. There are no sound options (the standard engine is the Oxo Synth2 core)
- **Themes**: 4 colour themes, with per-colour editing, export and import
- **MIDI input** (CC learn, BPM sync from MIDI clock), session log, and `.sy1` export
- Click "UPDATED" at the top of the screen to see the latest entry of `history.md` (`show all` for the whole history). The in-app viewer shows the Japanese `history.md`; the English version is [history.en.md](history.en.md).
- On the right, a text list of every parameter of the patch (changed items are highlighted, `changed only` filters the list). **The value fields are input boxes: type a number and press Enter (or click outside the field) to change that parameter.** ↑↓ change it by ±1 (Shift: ±8), Esc cancels. Numbers outside the range are clamped, and only digits can be typed (no letters or symbols; the minus sign is allowed only for key shift). The knobs and the sound follow immediately

## Usage

### Starting

No build is needed. Some browsers restrict pages opened directly from `file://`, so a simple local server is recommended.

```bash
cd elita1
python3 -m http.server 8000
# open http://localhost:8000/index.html in the browser
```

Everything it needs, including the Wasm core, is bundled, so it works without a network connection.

Click once inside the page or press a key to start the audio (a browser autoplay restriction).

### Playing

| Action | Effect |
| --- | --- |
| Click a key on the on-screen keyboard | Plays a note |
| `A W S E D F T G Y H U J K O L P` | Keyboard (one and a half octaves from C; the default, can be changed) |
| `Z` / `X` (or the `<` `>` buttons) | Octave down / up (the C3–C5 label changes) |
| `↑` / `↓` | Next / previous patch |

The key assignments can be changed in "Key config…" in Settings (next section). While Settings or any other window is open, PC keys do not play notes.

### Loading patches

- The `file` button, or drag and drop a `.sy1` file, loads one patch
- At start the 32 built-in patches are in the list and number 1 (Glass Needle) is selected (click the patch display or use the up / down arrow keys to change it)
- The `folder…` button picks a folder containing `.sy1` files (top level only, in name order)

Keys after a folder has been picked:

| Key | Action |
| --- | --- |
| `↑` | Next patch |
| `↓` | Previous patch |

It wraps around at the ends. The ▲▼ buttons on screen work the same way (▲ = next, ▼ = previous).
Chrome / Edge show a folder picker; Firefox / Safari show a folder upload screen. The folder has to be picked again after the page is reloaded.

### Exporting a patch

The `export .sy1` button in Patch Parameters (right side) saves the current state of the panel as a Synth1 `.sy1` file (it asks for a name and downloads `name.sy1`).

- The format is the same as Synth1's (CRLF line endings, the same order as the factory patches). It is written as `ver=113`, #0–#98.
- Patches of ver 105 and below (all factory patches) are converted on load to the values the real Synth1 shows after loading them (`#21`, `#37`, `#16` / `#18` / `#26` / `#28`, `#54`, `#55`; see history.en.md, 0.5.59). The export therefore matches what Synth1 saves. Versions 106–112 are not converted (unknown).
- Items that were in a loaded patch but are not on the panel (`#40`, `#50`, `#51`, `#86`–`#89`) are written back unchanged.
- The patch name and file name are ASCII only (Japanese and other characters become `_`), because Synth1 reads names in the OS character encoding.
- Loading and then exporting the 128 factory patches gives identical values. However, loading an exported file into the real Synth1 has not been checked yet.

### MML (the icon jingle, and playing from the console)

Click the icon at the top left (`e1.png`) and a short jingle is played in MML with the current panel sound (the loaded patch).
`ELITA.mml` (`js/mml.js`) is provided as a base for driving ELITA-1 with MML in the future.

```js
ELITA.mml.play("t120 o4 l8 cdefgab>c")   // play (calling it again stops the previous one and restarts)
ELITA.mml.stop()                          // stop
ELITA.mml.parse(text)                     // returns {events, duration, warnings} without sound
```

| Syntax | Meaning |
| --- | --- |
| `c d e f g a b` | Notes. `+` / `#` raises by a semitone, `-` lowers. Followed by a length (4 = quarter, 8 = eighth, …) and dots, e.g. `c+8.` `e-4` |
| `r` | Rest |
| `&` | Tie to the next note of the same pitch, e.g. `c4&c8` |
| `l8` | Default length |
| `o4` | Octave (`o4 c` = middle C = MIDI 60). `>` goes up one, `<` goes down one |
| `t120` | Tempo (the default is the BPM field) |
| `v12` | Velocity 0–15 (default 12 = 0.8) |
| `q6` | Gate 1–8 (8 = full length, default 8) |
| `'ceg'4` | Chord (all at once, one length) |
| `[ ... ]3` | Repeat (twice if no number) |
| `;` | Track separator (played at the same time) |
| `//` | Comment to the end of the line |

Notes are played through `engine.rawOn` / `rawOff`, so MML notes are not broken up by the Arpeggiator even when it is on. The number of simultaneous notes is the voice count (the patch's poly value, up to 32), and beyond it the oldest notes are cut. Ties across chords are not supported.

### Knob operation

- Drag (up/down) to change the value, mouse wheel for ±1 (Shift: ±8)
- Double-click returns to the default value
- Click the patch display (LCD) at the bottom to choose a patch from the selected folder directly (if no folder is selected, it opens the folder picker). ↑↓ to move, Enter to confirm, Esc to close
- LCD-style buttons go to the next item on click, the previous one on right-click, and also with the wheel. For the Effect / Delay / Chorus type, a click opens a selection list so you can pick directly (right-click and wheel still move one step at a time)

### Folding Patch Parameters

The **－ button** at the right of the Patch Parameters header folds the list into a slim strip (vertical when the list is on the left or right, horizontal when it is below), and the **＋ button** on the strip opens it again. The strip also shows how many parameters differ from their defaults. The main panel does not move.

The folded state itself is not saved: the page starts with the list open. The exception is a screen (or window) narrower than 1000 px: when Settings > "Narrow screens" is "Start folded" (the default), the page starts folded.

Where the list sits is chosen in Settings > "Patch Parameters position": **Left / Right / Below** (remembered). On a phone or tablet, Left puts the list at the start of the page; Below puts it under the main panel at the same width, so no sideways scrolling is needed.

### Drag editing of values (Patch Parameters)

Besides typing, **you can change a value by dragging the mouse over its box** in Patch Parameters. A small `↔` (or `↕`) mark to the right of the box and the pointer shape show that it can be dragged.

- The direction is chosen in Settings under "Value drag": **left / right (drag right = larger)** (default), **up / down (drag up = larger)** or **off**. The choice is remembered
- Hold Shift while dragging to move 4 times faster
- A plain click still lets you type as before (a movement under 3 pixels is not a drag)
- **Focus:** with Settings > "Value box focus" on **Click only** (default), dragging does not give the box keyboard focus, so the PC keys keep playing while you drag and afterwards. To type a number, click the box without moving (the PC keys then type instead of playing). **Always** gives the box focus as soon as you press it (the earlier behaviour; the PC keys do not play until you click elsewhere)
- **Mouse wheel:** with Settings > "Mouse wheel on values" **On**, point at a value box and turn the wheel to change it (one notch = 1, Shift = 8; wheel up = larger). No focus is needed. The default is **Off**. While On, the wheel over a value box does not scroll the list (use a label or the scroll bar)
- Parameters with few steps, such as wave or on/off, need a longer pull per step

### MIDI input (play from a sequencer in another app or tab)

Press "MIDI ●" to the right of the patch display to open the settings panel (Chrome / Edge only; Safari does not support Web MIDI). The first time, the browser asks for permission to use MIDI.

- **device**: choose the MIDI input device. To play from a sequencer in another tab (a web app), create a virtual MIDI port (the "IAC Driver" on macOS, loopMIDI or similar on Windows) and set the same port as the sequencer's output and ELITA-1's input.
- **channel**: OMNI or 1–16. **pitch-bend range**: ±1 to ±24 semitones (this sets the patch's `#40`; loading a patch restores that patch's value, and export includes it). **velocity → amp**: apply velocity to the volume.
- Received: notes, velocity, pitch bend, CCs (below), CC120 / CC123 (all notes off), MIDI clock.
- **CC MAP**: the defaults are CC1 → LFO1 amt, CC74 → filter frq, CC71 → filter res, CC64 → sustain. Right-click a knob → "LEARN CC…", then move a CC on your MIDI device to assign it (Esc cancels). reset / export / import are available. Settings and assignments are saved in this browser.
- **clock → BPM sync**: calculates the BPM from the MIDI clock (24 ppqn) and shows it in the BPM field (rounded to an integer).
- The bottom left of the screen shows the receive status (device, last message, BPM from the clock). `ELITA.midi.send([0x90,60,100])` in the console lets you test without a device.

### Session log (record what was played, and share it)

Press "● log" at the bottom of Patch Parameters to start recording, and "■ save log" to save `elita1-log-date-time.txt`.
Recorded: the notes played (note name, velocity, voice), knob changes (number, name, before / after), patch loads (items that differ from the defaults), MML playback, BPM,
the output level about every 0.25 s, errors, and the final state (in `.sy1` format). The log is built inside the browser and is not sent anywhere.
Attach this txt when you want to tell the developer what the sound was doing.

### Key config (PC key assignments)

"Key config…" in Settings opens the window.
- All 25 keys (C3–C5), octave down / up, next / previous patch and all notes off can be given any key you like.
- Click a key of the diagram (or a function row), then press the PC key you want. For the notes, the next key then waits for input by itself. `Esc` stops, `Delete` / `Backspace` clears that assignment.
- Pressing a key that is already used elsewhere moves it to the new place (the old assignment becomes empty).
- Presets: ELITA (default, A W S E …) / DAW style (Z S X D C V …, Q 2 W 3 E …, octave on ← →). "reset to default" returns to the default.
- Keys that cannot be used: Shift / Ctrl / Alt / Meta, Esc, Tab, Enter, Space, Backspace, Delete, F keys and lock keys, because they would clash with window operation.
- "export .json" / "import .json" save and share the layout. It is saved in this browser (`localStorage`, `elita1-keys`) and sent nowhere.
- How it works: keys are identified by the physical key (`KeyboardEvent.code`), so the keyboard layout and the Japanese IME state do not matter. Labels show the character of your actual layout where the browser supports it. `js/keymap.js` holds the data, `js/keyconfig.js` is the window.
- "reset to defaults" in Settings does not reset the key assignments.

### Themes (switching and editing colours)

The "theme" button at the bottom of Patch Parameters opens the colour window.
- 4 standard themes: Classic (the original colours), Dark, Midnight and Light. They switch instantly on click (no reload).
- Colour pickers (about 30 colours) change one colour at a time. A changed colour gets a "•". "reset colours" returns to the theme's colours.
- "export .json" saves the colours to a file and "import .json" loads them (so they can be shared).
- The chosen theme and edited colours are saved in this browser (`localStorage`). Nothing is sent anywhere.
- How it works: all colours are CSS variables (`:root` in `css/style.css`); `css/themes.css` overrides them per theme and `js/theme.js` handles switching and the window. The knobs and the oscilloscope also read the variables, so they change together. To add your own theme, write `:root[data-theme="name"]{ ... }` in `css/themes.css` and add the name to `THEMES` in `js/theme.js`.

### Sequencer (under the waveform)

Tap "Sequencer ▼" to open it (it starts closed). Notes are played with the sound on the panel.

- **MML tab**: write MML, then Play / Stop. With Loop on, it repeats from the end. How to write MML: [docs/mml.en.md](docs/mml.en.md) (Japanese: [docs/mml.md](docs/mml.md)). The "?" button opens a short version, and "Examples" puts a sample into the text box.
- **MIDI file tab**: "Open .mid" reads a Standard MIDI File (format 0 / 1); pick **one track** from the list and press Play.
  - The list shows name, channel, note count and range. Drum tracks (ch10) are dimmed and marked `[drum]`.
  - When one track holds several channels (format 0, for example), Channel narrows it down.
  - Loop: one loop is the track's end rounded up to a whole bar.
  - BPM from file: on = play at the file's tempo and set the BPM box; off = play at the value of the BPM box.
  - Pitch bend: off by default. Control changes, program changes and SysEx are not read.
  - Not supported: SMPTE time division, format 2, files over 4 MB.
- Notes go through `engine.rawOn` / `rawOff`, so the arpeggiator does not break them up.
- Files are only read inside the page; nothing is sent anywhere.
- Implementation: `js/smf.js` (MIDI file reader, no DOM), `js/seq.js` (playback and panel), `css/seq.css`. Test: `core/tests/test_smf.mjs`.

## Structure

```
elita1/
├── index.html          main page (panel + keyboard + waveform + parameter list)
├── core/               the C++ DSP core (Oxo Synth2 in `oxo/` plus the glue `oxo_core.cpp`), build script, tests, README
├── css/
│   ├── reset.css
│   ├── style.css       Synth1-style look
│   ├── compact.css     layout of the compact version
│   ├── params.css      look of the parameter list
│   └── themes.css      colour themes
├── patches/            the 32 built-in patches (written for ELITA-1; `bank.txt` lists them, see `patches/README.md`)
├── docs/               screenshots (screenshot / theme / midi / keyconfig)
├── img/                icon (e1.png) and waveform icons (SVG)
└── js/
    ├── loader.js       checks that the browser can run the Wasm core and loads the scripts in order (console message if it cannot)
    ├── core/           the browser side of the C++ / Wasm core (core-engine.js, core-worklet.js, the built oxo_core.wasm)
    ├── knob.js         SVG knob (replaces the NexusUI Dial used up to ver 0.6.2)
    ├── ui.js           the panel; registers every knob by its Synth1 parameter number
    ├── bpm.js          the BPM box (`ELITA.setBpm` / `ELITA.bpm`)
    ├── keymap.js       PC key assignment data (ELITA.keymap)
    ├── keys.js         keyboard (on-screen / PC keys)
    ├── patches.js      folder selection and patch switching
    ├── scope.js        oscilloscope
    ├── params.js       parameter list (right side)
    ├── history.js      update-history viewer shown when "UPDATED" is clicked (reads history.md)
    ├── mml.js          MML player (the icon jingle, `ELITA.mml`)
    ├── smf.js          MIDI file (.mid) reader (`ELITA.smf`)
    ├── seq.js          sequencer panel (plays MML / a MIDI file track)
    ├── log.js          session log recording (saved as txt)
    ├── midi.js         MIDI input (Web MIDI, CC learn, clock sync)
    ├── theme.js        colour theme switching and colour editing
    ├── settings.js     Settings window (Patch Parameters position and narrow-screen start state, value-drag direction, Key config and a note on the engine; no sound options)
    └── keyconfig.js    Key config window
```

### How it works

The panel (`ui.js`) manages every knob by its Synth1 parameter number (0–98) and exposes it as `window.ELITA`.

```js
ELITA.params          // current values { number: value }
ELITA.onChange        // (number, value) => {} called every time a knob moves
ELITA.set(no, value)  // set a value without the callback (clamped to the range)
ELITA.setValue(no, v) // set a value and notify the engine (MIDI and the input boxes use this). ELITA.params is the only owner of the state
ELITA.check()         // check that the display and the values agree (list of mismatches, empty = all agree)
ELITA.loadSy1(text)   // load .sy1 text
```

The only sound engine is the **C++ / Wasm core** (`js/core/core-engine.js`). It receives `ELITA.onChange` and sends the parameters and notes to the core inside one AudioWorklet. Voice allocation, portamento, unison, the arpeggiator, MIDI handling and the effects all run inside the core. The panel and the sound engine are separate, so the engine can be replaced on its own. `js/loader.js` checks the browser at start-up and, if it cannot run the core, prints `console.error('[ELITA] No sound: …')`.

**Settings** (the "settings" button at the bottom of Patch Parameters): there are no sound options. It has "Patch Parameters position" (Left / Right / Below; Left or Below suits a phone or tablet; remembered), "Narrow screens" (start with the list folded on a screen narrower than 1000 px; remembered), "Value box focus" and "Mouse wheel on values" (how value boxes behave; remembered), "Value drag" (direction of drag editing: left/right, up/down or off), "Key config…" (PC key assignments) and a note on the sound engine. If the core cannot run or fails to start, the reason (`No sound: …`) is shown there.

Signal path:

```
(the Synth1 signal path; the Oxo core follows this flow inside)
[OSC1 | OSC2 | RING | SYNC | NOISE | SUB] → Filter (+Filter Env) → Sat → Amp (+Amp Env) → voice sum
  → Master → EQ → Chorus → Delay → Pan → Limiter → SoftClip → output
LFO1 / LFO2 (shared by all voices) and the Mod Envelope (per voice) modulate pitch / filter / amp / P/W / FM
```

### The `.sy1` format

Line 1 is the patch name, line 2 is `color=…`, line 3 is `ver=…`, and the rest are `number,value` lines. The number of items depends on `ver` (75 / 87 / 99 items for 106 / 108 / 113); missing items are filled with defaults.

## Known issues and limitations

- **A comparison with the real Synth1 is still to be done.** The sound is left to Oxo Synth2's recreation and will not be identical.
- **What has been verified for the core:** automated tests in Node (the 32 built-in patches, fuzzing with random `.sy1` files and arguments) and a real-page test in Chromium (playwright). Safari and Firefox have not been checked.
- **When there is no sound:** in a browser without AudioWorklet / WebAssembly (bulk memory) the panel works but there is no sound. The console shows `[ELITA] No sound: …`.
- **Voices and unison:** the voice count follows the patch's poly value (`#94`), up to 32, and unison goes up to 8 voices. The CPU load of many voices + unison + effects differs from device to device (no benchmark yet).
- **MIDI:** input works only in browsers that support Web MIDI (only Chromium has been tested). MIDI output and program change are not supported.
- **Screen:** laid out for a desktop screen and not optimised for a phone in portrait. Touch playing works with the on-screen keyboard.
- **`.sy1` export:** loading an exported file into the real Synth1 has not been tried yet.
- The meaning of the parameter values follows Oxo Synth2's implementation ([core/README.md](core/README.md), in Japanese).

## Ideas for later

- Test on Safari / Firefox, and compare with recordings of the real Synth1
- Switching patches with MIDI program change, MIDI output
- Remembering the last folder
- A spectrum display

## Update history

See [history.en.md](history.en.md) (Japanese: [history.md](history.md)). Clicking "UPDATED" at the top of the screen shows the latest entry on screen, in Japanese (it cannot be read when opened directly with `file://`, so open it through a simple server).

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
