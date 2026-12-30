# Update history

[日本語版 / Japanese: history.md](history.md)

When the version is raised, what was done is added here (newest first).
Claude decides when to raise the version number and asks for confirmation first. The version shown on screen is the version label and the UPDATED date in `index.html`.
The in-app "UPDATED" window reads the Japanese `history.md`; this file is the English copy.

## ver 0.6.7 — 2026.12.30

**The title is changed, and the sound and touch problems on phones (Android) are fixed.** The sound engine (Wasm) is unchanged.

- **Title:** the top of the page now reads "Elita-1" + "A Web Synth Made with Respect for Synth1 (via Claude AI)" (the browser tab title is the same).
- **Starting the sound (phones):** on phones the sound could stay off depending on the timing and kind of the first touch, so starting can now be retried. The sound is resumed on every tap or key press, on returning from another app, and after the screen lock. If starting fails, the next tap tries again (`js/core/core-engine.js`).
- **"Audio check" in Settings:** shows the audio state (running / suspended), the sample rate, whether the core is ready, whether the page is https, whether AudioWorklet exists, and the output level. Use it to find out why there is no sound (`js/settings.js`).
- **Long-press menu suppressed:** a long press on the keyboard (or elsewhere on the panel) no longer opens the browser's "Download" / "Print" menu. Text fields and the knobs' CC-learn menu work as before (`js/keys.js`).
- **Strudel bridge label:** "BRIDGE ○ waiting" moved from the bottom right to the right end of the top button row (it covered the sequencer buttons).
- **README and screenshots:** both languages are rewritten in shorter sentences and the images are replaced with the current screen. Sequencer images (MML / MIDI file) are added.

## ver 0.6.6 — 2026.12.29

**A sequencer is added, and the screen is now one page: the panel + a right column.** The sound engine (Wasm) is unchanged. This entry sums up everything since 0.6.51.

- **Sequencer (right side):** plays MML and MIDI files (.mid) with the sound on the panel.
  - **MML tab:** Play / Stop / Loop. "?" opens the syntax help (click it again to close). "Examples" (right end of the Play row) has 4 basic samples and 6 demos of one tune by part (Strings / Lead / Bass / Piano / Pluck / Drums). How to write MML: `docs/mml.en.md`.
  - **MIDI file tab:** reads just ONE track, chosen from a list (name, channel, notes, range; drums are marked `[drum]`). For format 0 files you can pick a channel too. Loop, BPM from file, Pitch bend (off by default). CC and the like are not read.
  - Implementation: `js/smf.js` (reader), `js/seq.js`, `css/seq.css`.
- **Patch Parameters is gone:** the right column has the Settings / Theme / Export buttons on top and the sequencer below. The number list, "changed only", dragging and wheel editing of values, and the list-position and narrow-screen-fold settings are removed. Settings keeps only the sound engine note and Key config.
- **Rec (session log) is gone:** `js/params.js`, `js/log.js` and `css/params.css` are deleted; `css/layout.css` and `js/export.js` are added.
- **Fixed the gap at the top of the screen on phones:** on touch screens and narrow windows the page is no longer centred vertically; it starts at the top.
- **Receiver for Strudel (`js/bridge.js`, `STRUDEL_BRIDGE.md`):** code in the Strudel REPL (strudel.cc) can play ELITA-1 in another tab. Only strudel.cc is accepted as the sender, and only short MIDI messages (notes, CC, clock) get through.
- **Tests:** `core/tests/test_smf.mjs` (MIDI file reader) is added. The tests about the list were removed together with the list.

## ver 0.6.51 — 2026.12.08

**The Patch Parameters value boxes can now be operated while playing with the PC keys.** The sound engine (Wasm) is unchanged.

- **Cause:** dragging a value box gave it keyboard focus and left it there. While a text field has focus, the PC keys are treated as typing and not as playing, so the keys were silent both during and after a drag.
- **Dragging no longer takes focus (Settings > "Value box focus", default Click only):** dragging does not focus the box, so the PC keys keep playing during and after the drag. To type a number, click the box without moving (without movement it takes focus and selects the number as before). **Always** brings back the earlier behaviour (focus on press).
- **Mouse wheel changes a value (Settings > "Mouse wheel on values", default Off):** when On, point at a value box and turn the wheel (one notch = 1, Shift = 8, wheel up = larger). No focus is needed. While On, the wheel over a value box does not scroll the list.
- **Tests:** `core/tests/test_panel_sync.mjs` now checks that the PC keys play during and after a drag, that a click starts typing and the keys then do not play, the Always behaviour, the wheel (Off / On / Shift) and the new Settings buttons.

## ver 0.6.5 — 2026.12.07

**The Patch Parameters list can be placed where you want it, and several parameter-handling bugs are fixed.** The sound engine (Wasm) is unchanged.

- **Position:** the new Settings item "Patch Parameters position" puts the list on the **Left / Right / Below** (default Right; remembered). On a phone or tablet, Left puts the list at the start of the page. Below puts it under the main panel at the same width (960px, 440px tall); folded, it becomes a slim horizontal bar.
- **Start folded on narrow screens:** the new Settings item "Narrow screens" chooses whether, on a screen or window narrower than 1000px, the list starts folded into a slim strip (default Start folded; takes effect the next time the page is opened; remembered). Wider screens still start with the list open.
- **Fixed: the whole parameter set was re-sent on every note.** Each note from the keyboard, MIDI or PC keys re-sent about 100 parameters to the engine (about 200 for one press and release). The full set now goes out only once, right after audio is first started. The voice allocation of chords played at the same moment also follows the engine's design again.
- **Fixed: panel and core value ranges disagreed (19 parameters).** The range table now lives in one place (`CORE` in `js/ui.js`) and equals the core's (`core/oxo/Params.hpp`). The delay time knob is 0–19, the unison pitch knob 0–48, and unison num starts at 2. Typing 0 into osc2 wave or LFO dest gives 1, and export no longer writes out-of-range values (such as `1,0`). Chorus type cycles through x1, x2 and x4 only (x0 and x3, which the original panel does not show, are skipped; loading x3 works as before).
- **Fixed: the MIDI panel's pitch-bend range had no effect on the sound.** The value was only used for a status text. It now edits the patch's `#40` (bend range): it changes the sound and is exported with the patch; loading a patch restores that patch's value.
- **Tests:** added `core/tests/test_ranges.mjs` (the panel's range table equals the core's) and `core/tests/test_panel_sync.mjs` (real page: no re-send, no out-of-range values, chorus type cycling, MIDI bend range, the three positions and the narrow-screen start state).
- **Not fixed this time:** there is no output limiter (loud patches clip); the old JS loader used before the Wasm parser is ready converts differently from the real parser; export writes `ver=113`, which has not been checked against the real Synth1.

## ver 0.6.4 — 2026.11.23

**The Patch Parameters list can now be folded with a ＋ / － button.**

- The － at the right of the header folds the list into a slim vertical strip (30px wide). The ＋ on the strip opens it again. The strip also shows the number of parameters changed from their defaults.
- The main panel on the left does not move (the overall width is fixed, so the space on the right stays empty when folded).
- The folded state is not saved. The page always starts with the list open.
- The buttons work from the keyboard too; after a press, the focus moves to the other button.

## ver 0.6.3 — 2026.11.23

**NexusUI is removed.** The knobs are now our own SVG knobs.

- **NexusUI.js removed:** `js/NexusUI.js` (about 856 KB) is gone. The unpacked size of the package drops from about 2.28 MB to about 1.42 MB, and the zip from about 881 KB to about 714 KB.
- **Built-in knob:** the new `js/knob.js` draws the same shape as the NexusUI Dial (disc, pie filling from the top, needle, screw) with the same vertical drag, wheel and double-click operation. Drawn side by side with the same values, not a single pixel differed on screen. In vertical drag NexusUI reacted about one pixel later at the start, so a 9-pixel drag ends about 4 units higher with the built-in knob.
- **Notices and README:** the NexusUI row in `THIRD_PARTY_NOTICES.md` now says the code is no longer bundled; because `js/knob.js` was written after the drawing of the NexusUI Dial, only the permission notice is kept. The README intro, structure list, library list and the "NexusUI.js" wording at the top and bottom of the page were updated too.

## ver 0.6.2 — 2026.11.23

**The value boxes in Patch Parameters can now be changed by dragging the mouse.**

- **Drag editing:** drag over a value box to change it. The direction is set with the new "Value drag" item in Settings: left / right (drag right = larger, default), up / down (drag up = larger) or off. The choice is remembered. Shift makes it 4 times faster. A plain click still lets you type numbers as before.
- **Visual cues:** a `↔` mark (`↕` in up / down mode) appears to the right of the box and the pointer changes shape. While dragging, the box gets a ring. A line at the bottom of Patch Parameters also explains the operation.
- **Few-step parameters:** wave, on/off and similar items need a longer drag per step.

## ver 0.6.1 — 2026.11.22

**Imported the updated Oxo Synth2 (commit `dd4a129`).** Only the core swap, the Wasm rebuild and the notices update were done.

- **Core swap:** `core/oxo/` was replaced with the updated files, and `Simd.hpp` was added. The Wasm was rebuilt with the same procedure (the size grew from about 137 KB to about 371 KB). The patch that removes the mutexes was applied again as before.
- **Sound changes:** CPU load was about 15–25% lighter in local measurements. Levels stay within 1 dB for most patches, but some patches change in high-frequency content or loudness.
- **Known issue:** the built-in patches `11_grit_stack` and `27_square_pluck` now peak higher (about 1.7 and 1.1). Their volume was not adjusted. The test allows up to 2.0 for these two only.
- **Notices:** `THIRD_PARTY_NOTICES.md`, `core/NOTICE-OxoSynth2.md` and `core/oxo/LICENSE-OxoSynth2` were updated. The copyright holders are Francois Chabloz, sl23 and Eufex.

## ver 0.6.0 — 2026.11.21

**The old engine (Tone.js) is removed.** The Oxo Synth2 core is now the only sound engine.

- **Tone.js and related files removed:** `Tone.js`, `worklets.js`, `voice.js`, `fx.js`, `debug.js`, `calib.js`, `notes.js` and `engine.js` are gone. The BPM box moved to the new `js/bpm.js`. `loader.js` no longer chooses an engine; it only checks that the browser can run the Wasm core.
- **Message when there is no sound:** if AudioWorklet / WebAssembly (bulk memory) is missing, or the core fails to start, the console shows `[ELITA] No sound: …` and the note in Settings gives the reason (the panel keeps working). The automatic switch to Tone.js, and the reload it needed, are gone.
- **Settings:** the note about the old engine is removed (only Key config and the engine note remain).
- **Screenshots lighter and refreshed:** the 4 images in `docs/` were retaken on v0.6.0 and saved as 128-colour PNGs (about 810 KB → about 280 KB in total).
- **Documentation:** the README text from the old engine (debug mode, the not-implemented / recently implemented / differences sections, the structure list, libraries used) was removed, and "Known issues and limitations" was rewritten to match the current app. Tone.js was removed from `THIRD_PARTY_NOTICES.md`.
- **Tests:** `test_oxo_fallback.mjs` is replaced by `test_oxo_nosound.mjs` (an empty Wasm and a browser without AudioWorklet; checks the console and Settings messages).

## ver 0.5.7b4 — 2026.11.07

**Experimental: the sound engine is now Oxo Synth2.** The engine of [Oxo Synth2](https://github.com/chab/oxo_synth2) (MIT), built from measurements of the real Synth1's output, is compiled to Wasm and is THE sound engine. There is no switch in Settings (removed: "Sound engine", "Voice limits", "DSP flavor", "Filter engine", "Cutoff curve", "Hard sync anti-aliasing", "Voice variance", "Slow drift").

- **README notices (0.5.7b4):** the top of the README now states that ELITA-1 is not an official Synth1 product and that the sound engine uses Oxo Synth2 (MIT). Stale text from the old engine (voice counts, the "Sound engine" switch, the sound options in Settings) was corrected to match the current app.
- **Cleanup for public release (0.5.7b4):** removed files that might be third-party patches (2 files in `core/tests/patches/`, `docs/free_ride_audit.md`, and the 2 tests that read them). The only test patches now are `elita_test_unison.sy1` / `elita_test_fm.sy1`, newly written for ELITA-1 (`core/tests/patches/README.md`).
- **Notices (0.5.7b4):** added the license texts of the runtimes statically linked into the Wasm (LLVM libc++ etc., wasi-libc, Zig compiler-rt) under `core/licenses-wasm/`, corrected the "no libc" line in `THIRD_PARTY_NOTICES.md`, pinned Oxo to a commit hash, and made the `.sy1` statements match what ships.
- **Tidy-up (0.5.7b4):** removed leftover OpenSynth1 settings, stale notes in the READMEs, and screenshots that no longer match the app (`docs/settings.png`, `docs/synth1mode.png`).
- **32 built-in patches (0.5.7b4):** added 32 patches written for ELITA-1 (8 each of lead / bass / pad / pluck-keys-FX) in `patches/`. They are listed at start and number 1 (Glass Needle) is selected from the beginning (change it with the up / down arrow keys or by clicking the patch display). Not based on any Synth1 bank or third-party patch. Levels were measured with the parameters settled: about 0.45 peak in the intended range, under 0.9 for low, high and chord playing.
- **Touch (0.5.7b4):** on phones and tablets, touching knobs or keys no longer starts text selection or the copy callout: text selection, the long-press callout and double-tap zoom are turned off page-wide (input fields stay selectable).
- **Review follow-ups (0.5.7b4):** fixed notes hanging when a MIDI device is switched or unplugged (`allOff` was not sent), the master-volume CC learn turning into `NaN`, the page staying silent when the Wasm core fails to start (a failure message and a timeout were added; it falls back to Tone.js), and the missing LEVEL lines of the session log with the core. Removed the dead settings machinery and the `&& false` condition; added validation of the MIDI settings and imported maps, a file-name check for `bank.txt`, a size cap for MML expansion, and range clamping in the C API (Wasm rebuilt). Tests now include random input (3000 `.sy1` texts and 3000 API calls) and the fallback when the Wasm cannot start.
- **Old core removed (0.5.7b4):** deleted the unused `core/os1/` (OpenSynth1 code), `core/elita_core.cpp` and the old tests that depended on them; the OpenSynth1 entry is gone from `THIRD_PARTY_NOTICES.md`.

- **Engine:** `core/oxo/` (Oxo Synth2's `EngineCore`; only two `std::mutex` uses were removed for Wasm) and `core/oxo_core.cpp` (a C API for the AudioWorklet). `core/build_oxo.sh` builds `js/core/oxo_core.wasm` (needs zig). Its output matches native Oxo to 7 digits.
- **Voices:** allocation (round robin, steal order), mono / legato, portamento, unison and the arpeggiator all run inside the core (16-sample event grid). Polyphony is the patch's #94 (1..32), unison up to 8. `notes.js` is now only for the Tone.js fallback. MML notes are affected by the arpeggiator when it is on.
- **Loading `.sy1`:** parsed by Oxo's `Sy1Codec` (exact per-version conversion, out-of-range clamping, init values for missing lines). **LFO destinations keep the file's 1..7 values** (up to 0.5.7d they were shifted by one, 0-based); export writes the same values.
- **Hidden parameters:** #40 (bend range), #50 / #51 (wheel sensitivity) and #86..#89 (MIDI routing) are sent to the core. MIDI pitch bend goes to the core as the raw 14-bit value and its range is the patch's #40 (the MIDI panel's "pitch-bend range" is not used by the Oxo engine).
- **Fade on patch load:** a patch load fades the voice mix out in 25 ms so the parameter changes land at silence.
- **Fallback:** the old Tone.js engine runs when the browser has no AudioWorklet / WebAssembly (bulk memory) or the core fails to start (Settings says why); `?engine=tone` forces it. SIMD is no longer needed.
- **Tests:** `core/tests/test_oxo_core.mjs` (Node) and `core/tests/test_oxo_page.mjs` (Chromium).
- **License:** Oxo Synth2 is under the MIT License (© 2026 Francois Chabloz). The license text ships in `core/oxo/LICENSE-OxoSynth2` and the credit is in the footer, Settings, README and `THIRD_PARTY_NOTICES.md`. Its names and icons are not used.
- **Not verified:** the sound has not been compared with the real Synth1. Oxo's own difference from the original (416 presets: level 1.00 / spectrum 2.40 / envelope 3.01 dB) is the guide.

## ver 0.5.7d — 2026.11.05

**FM as OpenSynth1 does it (phase modulation).** With Settings > "Modulation spec (experimental)" on OpenSynth1, FM (#45, LFO to FM, mod envelope to FM) is phase modulation: the phase OSC1 (and the sub) is read at moves by OSC2's output x depth (#45/127 to the power 1.2 x 9.5 cycles). ELITA's own FM is frequency modulation in cents (#45 squared x 4800 cents), and at #45=49 the OpenSynth1 one is far deeper (one patch: about 17 times brighter). With unison every OSC1 copy is modulated by the OSC2 copy of the same number. Set it to ELITA for the previous sound. The A/B test (79 cases) passes with the ELITA setting. (That test and its patches were removed from the public package.) Not yet compared with the real Synth1.

## ver 0.5.7c — 2026.11.05

**Experimental: "Modulation spec", which assumes the OpenSynth1 numbers are right.** Settings > "Modulation spec (experimental)" switches between ELITA (the values measured so far) and OpenSynth1. **This version defaults to OpenSynth1**, to narrow down why some patches do not sound like Synth1. C++/Wasm core only; the Tone engine is unchanged.

- LFO to filter: +-4 oct -> about +-1.6 oct (1884 cents). LFO to pitch: OSC2 +-12 semitones, OSC1&2 +-2 semitones. LFO speed (free run): 0.1 x 300^x Hz.
- Mod envelope to OSC2 pitch: +-48 -> +-24 semitones.
- Unison detune: 100 cents in all -> +-85 cents (at #75=127). A patch without #93 gets 2 voices (ELITA default 4 -> 3 voices).
- OSC2 pitch (#2): the OpenSynth1 table (35 points differ by one semitone; #2=39 goes from -23 to -24).
- Not changed: LFO key sync (still one shared LFO; no difference in mono), unison pan, LFO to amp / p/w / FM / pan.
- A/B test with the setting on ELITA passes all 79 cases as before. 
- Not yet compared with the real Synth1; the measurements decide which is closer .

## ver 0.5.7b — 2026.11.04

**The filter of OpenSynth1 (MIT) can now be selected.** Settings > "DSP flavor: Filter" switches between ELITA (default) and OpenSynth1. The default sound is unchanged (all 79 A/B cases pass).

- **Fixed: a particular patch did not sound like Synth1.** Two causes. (1) Unison copies started at staggered phases (i/N turns, the Tone.js way), so 2-3 triangle copies cancelled at note-on: nearly silent (about -60 dB), swelling over seconds. The copies now start in phase and the doubled gain trim (-6-1.1N dB) is gone (core config 13 `uniSync`, always on in the app; the A/B test keeps the Tone-compatible start). (2) The LFO destination was off by one (.sy1 counts from 0, the panel internally from 1): +1 on load, -1 on export, so this patch's LFO1 now drives the filter, not the pitch. Peak of the real patch 0.012 -> 0.077. (That test was removed from the public package.) The old Tone engine's unison is unchanged. The volume (about -12 to -14 dB) and brightness calibration gap is not addressed yet.
- **Voice indicator (UI):** the Voice panel moved up so its top lines up with the volume / patch-select box on the right, and a Synth1-style indicator fills the space below it: 16 cells (a sounding voice is lit, release included, same colour as the existing LEDs), two L/R level bars, and the voice count (e.g. `3/5`). With POLY above 16 there are 32 cells in two rows. The `voices 0/5` text beside the keyboard is gone. The C++/Wasm core gained `ec_voice_mask` / `ec_peak_l` / `ec_peak_r` (posted to the main thread about 30 times a second; nothing is posted in offline renders). Works with the Tone engine too. Test: `core/tests/test_voiceind.mjs`.
- **Imported:** `core/os1/` holds the OpenSynth1 filters (LP12 / LP24 / HP12 / BP12 / LPDL), envelope and oscillator code without JUCE (source and license in `core/os1/NOTICE-OpenSynth1.md`). Its output matches the original over about 9.08 million comparisons, bit for bit. Only the **filter** is connected to the core (envelope and oscillators are not yet).
- **Fixed (found in review):** with a high cutoff (large #19, key track, LFO) the OpenSynth1 state-variable filter used to settle on a constant DC level. The cutoff is now limited to `min(16000, SR/3)` Hz, and a regression test was added.
- **Licensing:** added `LICENSE` (MIT License), and `THIRD_PARTY_NOTICES.md` with the copyright notices and full license texts of the bundled third-party code (Tone.js, NexusUI, destyle.css, OpenSynth1). Added `js/Tone.js.LICENSE.txt`, which the Tone.js header points to, and a `.gitignore`.
- **Known limits:** switching the flavor makes a click. LPDL is up to 16 dB quieter than LP24 at low cutoff and high notes and keeps a small DC (up to -0.023). CPU load is about 1.4 to 3.5 times that of the ELITA filter.

## ver 0.5.7 — 2026.11.03

**The sound engine has been replaced by a C++ / WebAssembly core.** The Tone.js sound path used too much CPU to get the lightness of the real Synth1, so only the audio processing was moved into a C++ core that runs inside one AudioWorklet. The UI (panel, keyboard, patches, MIDI, arpeggiator) is unchanged. The new engine is the default, and the original Tone.js engine can be chosen in Settings. The technical notes are in [core/README.md](core/README.md) (Japanese).

### How it went

1. **The question:** it started with "the audio is limited by JavaScript / Tone.js and too heavy; is there a way out, such as Wasm?". So Tone.js was taken out of the audio path and the audio processing was gathered into one AudioWorklet.
2. **Decisions:** reuse the UI as it is and lighten only the sound engine; use **C / C++** rather than Rust (freestanding C++17 with no libc, no exceptions and no heap, built with clang and wasm-ld only, no Emscripten). The built `.wasm` is included, so you do not need to build it to use it.
3. **Method:** the original engine is the reference and the aim is "the same sound". Each stage was checked by **A/B tests that play the same patch on the old engine and the new core and compare the waveforms**, and the blocks were also compared directly with the real Web Audio nodes (`BiquadFilterNode`, `DynamicsCompressorNode`, ...) and Tone.js's `Envelope`.

### Milestones

- **M1 (skeleton):** one voice, OSC1 / OSC2, filter, envelopes, unison, master / pan, soft clip; a switch between the engines and a CPU comparison. Band-limited wavetables (11 octaves), our own math functions, a filter with the same formulas as Chromium's BiquadFilterNode.
- **M2a:** sub, ring, hard sync (with PolyBLEP / PolyBLAMP), FM, unison stereo width (#84).
- **M2b:** two LFOs (all shapes, 7 destinations, tempo sync, key sync), the mod envelope, the ladder filter, per-voice slop / drift, the unison pitch layer (#85).
- **M3:** all the effects (3 distortions, deci., r.m., comp., ph.1-4, EQ, tone, chorus x1-x4, stereo delay, limiter). The compressor and limiter use the same algorithm as Chromium's `DynamicsCompressorNode`, within -80 dB of the real node.
- **M4:** **the engine can be chosen in Settings** (no URL needed). With C++ / Wasm, Tone.js is not loaded at all.

### Settings > Sound engine

- The choices are **C++ / Wasm** (default) and **Tone.js** (original). Changing it reloads the page and carries the current patch and master volume over (held notes stop). The choice is saved in this browser.
- If the browser cannot run AudioWorklet / WebAssembly (bulk memory, SIMD), or the core fails to start, that tab uses Tone.js automatically and Settings says why (the saved choice is unchanged).
- `?engine=core` / `?engine=tone` in the URL forces one for that page view (not saved). `reset to defaults` does not change the engine.
- The script tags of `index.html` were replaced by a single `js/loader.js`.

### Results

- **CPU load** (same Chromium, share of one core): 5 voices 35.3% old -> 1.6% new; 5 voices with unison 3 73.5% -> 2.9%; 16 voices with unison 4 247% -> 9.9%; 32 voices with unison 8 (the Synth1 maximum) 1608% -> 34.2% (about 22 to 47 times; the old engine's numbers vary by 10 to 50% between runs). Start-up went from 0.5 to 11 seconds down to about 0.08 seconds.
- **79 A/B cases** pass. There are also unit tests for the math, filters, envelopes, oscillators, LFO, analog character and effects, a page smoke test, and the engine-switch test (25 checks).

### What we found

- The roughly 6 ms delay of the old engine was not Tone's scheduling but the 6 ms look-ahead of the last-stage limiter (`DynamicsCompressorNode`). The new core uses the same 6 ms (it can be set from 0 to 20 ms in the core's configuration).
- In the phaser, connecting a `Tone.LFO` to `Filter.frequency` makes Tone overwrite the signal's own value (600 Hz), so the sweep is +-depth around 0 Hz. The new core matches that behaviour.
- A bug in the new core, where the unison detune was applied to the (non-unison) pulse wave, was fixed. The stereo width (#84) is built in the old engine from a second set of oscillators and a fold-down factor, so it is reproduced with the same structure.
- A very steep pitch sweep (2700 cents in a few ms) differs in waveform by about 0.03 to 0.08 cycle (level and pitch track match). We think the cause is that the old engine's envelope and oscillator start a few samples apart, but we did not isolate it. Only these 3 A/B cases have a looser tolerance.

### Known limits

- Verified only on Chromium (headless). Safari / Firefox are untested.
- The new core band-limits the pulse wave, so it has no aliasing; noise is random, so its waveform cannot match.
- The files of the original Tone.js engine (`Tone.js`, `voice.js`, `fx.js`, `worklets.js`, `debug.js`) are kept so that it can be chosen in Settings (they are not loaded when C++ / Wasm is chosen).

## ver 0.5.61 — 2026.10.30

The results of the single-parameter Synth1 AU measurement (OpenCode, `measure_kit`) are now in the numbers. ELITA's own output is run through the same fit script (`fit_cutoff.py`) and matched to the AU values. The `#29` and `#30` changes can make the output up to about +7 dB louder (to match the AU's reference).

- **`#19` cutoff table**: now 17 points in steps of 8 (frq 32..112 within 3 % of the AU). frq 0..24 cannot be estimated on the ELITA side, so those are provisional. The ceiling (`CUT_MAX`, 12.3 kHz) is unchanged, as measured. The ladder table was scaled by the same ratios.
- **`#21` zero point is 64, 0.1495 oct per step** (0.5.60 had 63 / about 0.156 oct). The `#19` table had been tuned about +0.156 oct too bright to compensate, so both were fixed together.
- **`#22` key track**: pivot note is C3 (C4 was wrong). Slope at #22 = 127 is 0.99 below / 0.90 above the pivot (oct per oct), compressed for smaller values (below (v/127)^0.66, above 0.9 (v/127)^0.85).
- **`#29` gain**: no longer linear; the AU dB table (127 = 0 dB, 64 = -12.3 dB, 32 = -22.4 dB). The level at 92 is as before.
- **`#30` velocity**: dB = -(1 - vel) x (sens / 127) x 29.5.
- **`#35` delay time**: a 20-step note-value table (0.1 .. 2000 ms at 120 BPM). Tempo sync is not verified.
- **`#83` spread**: the sides were swapped (0 delays the right channel, 127 the left). 64 is zero, +-100 ms on an exponential curve.
- **LFO** (from OpenCode's re-check `VERIFY_v0.5.60b`; the earlier "destination / wave lists disagree" was a mix-up between the test-case state numbers and the real values):
  - Wave numbers: `0 = saw down`, `1 = tri`, `2 = pulse`, `3 = s&h`, `4 = rnd (smoothed random)`, `5 = sine`. The AU measurement read 4 as a rising saw, but both the Synth1 manual and OpenSynth1 list a smoothed random there, so that is used (0, 1 and 5 agree in all three). `0` inverts the send to get a falling saw. A bug where key sync added random values to sine and other waves is fixed too.
  - Speed (`#43` / `#48`, free run): the measured table, 0.29 .. 94.7 Hz (it was 0.1 .. 20 Hz, about 5 times too slow at the fast end).
  - Pitch depth (`#44` / `#49`): the measured table (8 -> 132, 64 -> 1869, 127 -> 6860 cents p-p).
  - Destination 7 (pan) is now implemented (a Panner per voice; depth `#44 / 100` is provisional).
- **`#98` tone**: 1-pole LP / HP (`Tone.OnePoleFilter`) with the measured 3 dB points (LP 0 -> 186 Hz .. 48 -> 5.9 kHz, HP 80 -> 40 Hz .. 127 -> 6.6 kHz).
- **Bug fix (same version):** `Tone.OnePoleFilter`, used for the `#98` 1-pole filters, is unstable above fs / pi (about 14 kHz at 44.1 kHz); with the delay ON the output turned into NaN and went silent. Replaced it with a bilinear one-pole filter.
- **Bug fix (same version):** the LFO pitch depth table (`#44` / `#49`) was log-interpolated, which gives NaN for depths 0..7. In 63 factory patches that use an LFO (Piano, Hit, the guitars, basses, strings...) only the first voice got the patch and the other voices kept the previous one (only the first key press sounded right). It is linear now, and one failing voice can no longer leave the others on the old patch. Checked on all 128 factory patches: every voice has the same settings.
- **Fixes from checking against the Synth1 manual (Robert Heaton) and OpenSynth1:**
  - In legato, the mod envelope retriggers on every key press (the other envelopes keep running as before).
  - The sub oscillator follows unison, FM, detune and tune (it used to follow only OSC1's pitch).
  - OSC2 wave `0` is silent, as in OpenSynth1 (shown as "(none)"). The real Synth1's behaviour there is not verified.
- **Ladder table** is back to the directly fitted measurements (no biquad ratio scaling needed).
- Not yet applied / verified: LFO filter / p/w / FM depth (the filter's +-4800 cents is suspected to be too deep), tempo sync for LFO and delay, `#19` frq 0..16, `#24` velocity tracking, res / LP12 / HP / BP dependence, LFO key sync, and the 128-patch comparison (including the +3.3 dB `#29` and +4.0 dB `#30` headroom change).
- Check: ELITA's `#19` / `#22` / `#29` measured the same way as the AU: cutoff within 2 % (`#22` within 7 %), gain within 0.1 dB. The 128 factory patches have not been compared again yet.

## ver 0.5.60 — 2026.10.28

The interpretation of .sy1 values was reviewed against the Synth1 v1.12 manual's parameter tables and the values of the 128 factory patches, and the mismatches found were fixed (checklist: `audit_sy1_interpretation.md`).

- **The filter envelope amount (`#21`) is now bipolar (fixes a regression in 0.5.59).** In Synth1 `#21` is bipolar, with 63 as zero (manual: -63 to +64) and about +-10 oct (AU measurement). 0.5.59 added the legacy conversion (`63.5 + old / 2`) but the engine still read the value as unipolar (`v / 127 x 8.64 oct`), so the 16 patches whose old value was 0 (no envelope) opened by about 4.3 oct at the converted 63 (spectral centroid of 054 Voice 1.0 -> 4.0 kHz, 053 Choir 0.34 -> 1.0 kHz, 020 Church Organ 0.36 -> 0.76 kHz; 0.5.58 did not do this). The envelope range is kept within 28 Hz to 12.3 kHz, and negative values (the filter closing) now work.
  - Note: patches where the error of the base cutoff table `#19` (frq 0-48 are extrapolated) was being made up by `#21` (the Piano `002` and so on) get darker for now. This is a known state until `#19` is measured (0.5.59 did not aim at that compensation; it matched by chance through conversion plus the unipolar reading).
  - The now unused `CUT_OCT` was removed.
- **The arpeggiator type (`#31`) follows the manual order.** 1 = up/down, 2 = up, 3 = down, 4 = random (before: 1 = up, 2 = down, 3 = up/down, two of them wrong). 6 of the 8 factory arpeggio patches (`#31` = 1) now play up/down. The order of the panel button was changed to match.
- **The delay tone (`#98`) is bipolar with 64 = flat.** Below 64 a low-pass on the wet signal (down to about 1.5 kHz), above 64 a high-pass (up to about 800 Hz); the default is 64. Before, 64 put a low-pass at about 5.4 kHz and darkened the delay of patches saved by Synth1 as ver=113 (`#98` = 64). Factory patches have no `#98`, so they use the default 64 (flat). The cutoff ranges are provisional.
- **The delay spread (`#83`) shifts the channels by up to +-100 ms (64 = none, default 66).** Before, 0-127 stretched the right delay by x1 to x1.5, which made the right channel about 26% longer in ver=113 patches (66). The curve is provisional.
- **The range of the osc1,2 fine tune (`#72`) is +-62 cents** (manual: -62 to +61; before +-100 cents). All factory patches are 64, so factory sounds do not change.
- The delay line of the debug view (`ELITA.debug.graph()`) now shows the left / right delay (ms) and the tone LP / HP.
- Regression: all 128 factory patches loaded and played with no errors, and the conversion of the 6 patches re-saved by the real Synth1 still agrees.
- Next (not started): stop comparing whole patches and measure one parameter at a time on the AU (`#29` gain, `#22` key track, `#19` (0-127), `#35` delay time, the LFO destinations and waveforms, the cents of `#3` / `#72` / `#76`, `#5` mix, `#45` FM, the attack curve). For `#29`, a patch with #29 = 92 is 1-3 dB quieter than the AU and a patch with #29 = 52 is 6-8 dB louder, so the curve may not be linear.

## ver 0.5.59 — 2026.10.28

- **Patches of ver 105 and below are now converted on load, as the real Synth1 does.** Synth1 converts some values of old patches (all 128 factory patches are ver=105) into its internal form when it loads them, and writes ver=113 when you save. ELITA-1 used the raw values, so it sounded different from the real thing (pianos, drums and so on).
  - Measurement: I compared 6 factory patches re-saved by the real Synth1 (001 / 002 / 004 / 113 / 115 / 118) with their original values and derived the rules. With the same rules in ELITA, reloading all 6 gives the real Synth1's saved value for all 8 affected numbers (checked).
  - `#21` filter env amount: `floor(63.5 + old / 2)` (31 -> 79, 127 -> 127). `#37` delay d/w: `floor(old / 2)`. `#16 / #18 / #26 / #28` decay / release time: interpolated through 17 measured points (102 -> 97, 64 -> 62, 19 -> 6; the ends 0 and 127 are assumed). `#55` chorus feedback: 0 -> 64. `#54` chorus rate: 64 -> 50 (one observation each for the last two).
  - Versions 106-112 are left as they are, because it is not known whether they are converted (re-saving a 106 / 108 patch in the real Synth1 would tell). After loading, the display says "(converted to ver 113 values)".
  - Export still writes ver=113. With the conversion in place, a .sy1 exported after loading a ver=105 patch now matches what the real Synth1 saves (before, unconverted values were labelled ver=113).
  - Effect: the harmonic balance of the Piano (`002`) is now about 11 dB from the converted real-Synth1 AU render on average, down from about 20 dB (the AU render itself agrees with the real recording to 2-4 dB). Honky Piano (`004`) got a little worse by this measure, about 4 dB -> about 7 dB (see the open items below).
  - Note: `#37` d/w is halved, but ELITA's d/w curve (`v / 127`) is still a guess; the delay of the factory patches now sounds at about half the former amount (the real Synth1's new d/w curve is not measured). `#54` lowers the chorus rate from about 2.1 Hz to about 1.3 Hz.
- **The filter envelope peak is now stopped at 12.3 kHz.** Band-pass / high-pass patches with a large envelope amount (the hat `113`: BP, `#21` = 127) put the cutoff at 247 Hz x 400 = about 98 kHz, above half the sampling rate, and went silent (since 0.5.57; 113 is the only factory patch). The amount is limited so that the peak does not exceed 12.3 kHz, which is the ceiling measured on the Synth1 AU. 113 now sounds (peak 3e-6 -> 0.15). Low-pass patches whose peak was above 12.3 kHz (16 patches) lose a little of the very top.
- Regression: all 128 factory patches loaded and played with no errors, and every envelope time is finite.
- Tidy-up: the filter envelope amount calculation, which was written in two places, is now one `setAmt()`; the unused `ELITA.legacyConvert` was removed (no change in sound).
- **What the comparison showed (no code change)**: against the converted Synth1, the provisional base-cutoff table (`#19`, frq 0-48 extrapolated) is a bigger error than the `#21` formula or the sweep shape. Reading `#21` as "64-centred +-10 oct on the converted value" is consistent, but the Piano with `#19 = 44` fits best with a base about 1.5 octaves higher. The experimental sweep switch (octave-linear) is in a separate zip (`experiment_sweep.zip`) and is not in the main tree.
- Open: measure `#19` (frq 0-48) on the AU (`#19` = 0-80 with `#21` = 64), the shape of the filter envelope sweep (Hz-linear or octave-linear), how `#21` should be read (unipolar or bipolar), the real curves of `#37` / `#54`, and whether ver 106-112 are converted.

## ver 0.5.58 — 2026.10.27

- **The decay / release times of the amp and filter envelopes now follow Synth1 measurements.** Patches with S = 0, where the decay is the sound (pianos, guitars), faded several to more than ten times faster than on the real thing (a piano with D = 102: about 7.5 s on Synth1, about 1.4 s in ELITA).
  - Measurement (OpenCode rendered the Synth1 Audio Unit offline; saw wave, S = 0, filter fully open): the time for the level to fall 60 dB from the peak is 0.03 / 0.07 / 0.20 / 0.58 / 1.7 / 5.0 / about 16 / about 46 s for D = 16 / 32 / 48 / 64 / 80 / 96 / 112 / 127. Decay and release gave the same curve. I measured the supplied wav files again myself and confirmed the same values.
  - Fit: `T60(v) = 0.0088 × exp(0.0665 v)` s (−15% to +8% for v = 8–127). `T60()` / `tEnv()` in `calib.js`.
  - Tone.js's exponential envelope reaches −60 dB after `6.908 × ln(t + 1) / ln(200)` s for the time t that is set (checked by rendering). So the value of `time()` was never the real decay time, and the gap grew with D (D = 127 should have been 8 s by `time()` but was about 2.8 s). The new setting inverts this relation and passes `t = exp(T60 × 0.7669) − 1`.
  - ELITA measured again with the same neutral patch (time to fall 60 dB, ratio to Synth1): D = 16 → 1.00, 32 → 0.86, 48 → 0.85, 64 → 0.98, 80 → 1.08, 96 → 1.03, 112 → 15.1 s (0.96), 127 → 41 s (0.90). Before (0.5.57) it was 0.04–0.18.
  - Regression: all 128 factory patches loaded and played without errors, and all envelope times are finite. Strings (`001`, `090`) and MuteTrumpet (`060`) keep the same level over time within ±1 dB. Piano (`002`) now falls about 12 dB in 1.5 s (before: 58 dB), and Glocken (`010`) and Honky Piano (`004`) ring longer.
  - Attack (A) is a different curve (measured: A = 64 / 80 / 96 / 112 reaches −1 dB of the peak in 0.11 / 0.43 / 1.7 / 6.9 s) and its shape is unknown, so it is unchanged. The modulation envelope (`#12` / `#13`) is also unchanged because it has not been measured.
  - Assumptions: the filter envelope (`#16` decay, `#18` release) uses the same curve as the amp (only the amp was measured). The shape of the decay toward S > 0 (the time constant of the exponential toward S) is extrapolated from the S = 0 measurement.
- The debug view (`ELITA.debug.graph()`) now shows the amp decay / release as the number of seconds to fall 60 dB (Tone's internal values are huge and confusing).
- Still open: the dark Piano caused by the provisional filter frequency table (frq 0–48) is not addressed here. It needs Synth1 recordings (frq 0–48).

## ver 0.5.57 — 2026.10.26

- **Added "Ladder bass feedback" to the Ladder** (Settings): Full (default, as before) / High-passed (150 Hz). The low end is removed from the resonance feedback (feedback = output − its one-pole lowpass), so the bass thins out less at strong resonance. The structure was taken from the filter of js303 (a TB-303 clone) as an idea; no code or coefficients were copied. The implementation keeps the delay-free (ZDF) feedback solution and uses the previous sample only for the state of the lowpass.
  Measured (Node, ladder alone, 48 kHz): 55 Hz sine, cutoff 800 Hz, k = 3.6: gain Full −13.2 dB → High-passed −6.1 dB. No difference at k = 0 (−0.08 dB), and none at 440 Hz (−13.1 → −13.0 dB). No divergence with per-stage tanh either. **Not compared with Synth1** (resonance has not been recorded from Synth1), so whether it gets closer to the real thing is unconfirmed.
- **Added "Cutoff curve" to Settings**: Table (default, as before) / Smooth (a monotone cubic through the measured points). The two differ by at most 0.034 octave (about 2%) over the whole range, which is hard to hear. Both pass exactly through the measured points (frq 64–112). frq 0–48 stay provisional because there are no Synth1 recordings yet.
- **Why measurements are needed**: the Synth1 calibration patches (`calib_filter/`) are at hand, but the recorded wav files are not. Refitting the whole range with a polynomial needs recordings of frq 0 / 16 / 32 / 48 / 127 and of different resonance values.
- Updated the README (Japanese and English).

## ver 0.5.56 — 2026.10.23

- **Added Key config** ("Key config…" in Settings, `js/keymap.js` and `js/keyconfig.js`): the formerly fixed PC key assignments can now be changed. This covers all 25 keys, octave down / up, next / previous patch (↑ / ↓) and all notes off. Click a key of the diagram and press a key to assign it; for notes it moves on to the next key by itself. Esc stops, Delete / Backspace clears. Pressing a key that is in use moves it. Unusable keys (modifiers, Esc, Tab, Enter, Space, Backspace, Delete, F keys, lock keys) are rejected.
- Two presets: ELITA (default, the same layout as before) / DAW style (Z S X D C V … and Q 2 W 3 E …, octave on ← →). Reset and export / import (.json) are included. The layout is saved in the browser (`elita1-keys`).
- Keys are identified by `KeyboardEvent.code` (the physical key), so keyboard layout and Japanese IME state do not matter (`key=ち` with `code=KeyA` is recognised). Labels on screen use the character of the real layout where the browser supports it, otherwise they are derived from the code.
- **Behaviour change**: while Settings, theme or Key config (any dialog) is open, PC keys no longer play notes or switch patches (before, they did).
- Tests (Playwright): default layout unchanged / ↑ ↓ switch patches / learn mode, key stealing, Space rejected, Esc, all-notes-off assignment / kept after reload / DAW preset / export and import. No errors.
- Limits: 25 assignable keys (same as the on-screen keyboard). Some special keys may be taken by the browser.
- Small fixes from an external review (opencode / DeepSeek): `POLY` undefined in `debug.js` (the note-on log did not appear with debug on) now `S.POLY`; losing window focus also clears the record of held keys (the next press after releasing was silent); key names like `constructor` in an imported JSON no longer misbehave; a guard in the Settings button handler. The sound is unchanged.
- Updated the README (Japanese and English) and the screenshots. Added `docs/keyconfig.png`.

## ver 0.5.55 — 2026.10.16

- **Added "Voice limits" to Settings**: ELITA (default: 5 voices, unison up to 3) / **Synth1 spec** (the ranges of the real panel: the voice count follows the patch's poly number (`#94`, 1–32) and unison goes up to 8). While Synth1 spec is on, the screen says so: a yellow "SYNTH1 SPEC MODE" badge in the title bar, "(Synth1 spec)" next to the voice counter at the keyboard, and the settings button lit yellow. The choice is saved in the browser.
- The voice count can now change at run time (before, 5 voices were created at start-up and fixed): voices are added up to the needed number, and when the count goes down the extra voices are removed from the audio graph (idle voices keep their oscillators running). Added `Voice.dispose()`. `S.POLY` / `S.UNI_MAX` are the current limits, readable through `ELITA.engine.POLY` / `unisonMax` / `limits`.
- Measurement (relative values with this container's software audio): ELITA (5 voices) and Synth1 spec with poly 16 run in real time; with poly 32 the audio clock advances at only about half of real time even when idle. So poly 32 with unison 8 is very heavy, and what to expect on a real machine has not been measured. Changing the voice count, unison 8 (fat waves ×8) and 24 simultaneous notes with poly 32 all worked without errors.
- Still not supported: unison for pulse waves, even in Synth1 spec (Tone.js fat oscillators have no pulse). Stopping idle voices to reduce the load is a task for later.
- Updated the README (Japanese and English) and the screenshots. Added `docs/synth1mode.png`.

## ver 0.5.54 — 2026.10.15

- **Added a Settings window** (the "settings" button below Patch Parameters, `js/settings.js`): lets you choose how the engine behaves. The choice is saved in the browser. **`?filter=ladder` is removed**; use "Filter engine (Biquad / Ladder)" instead. All defaults give the same sound as before.
- **Added "Ladder character" to the ladder filter**: Soft limit (as before) / Per-stage tanh (tanh on the input and on every stage, ARGON style). Measured: with a small signal and resonance 0 the difference is −0.02 dB (practically the same). Near maximum resonance, Per-stage tanh levels off naturally (k = 3.6, amplitude 0.5: 10 dB lower, no runaway). CPU is about twice that of Soft limit (around 3% for 5 voices, rough estimate in Node). Note: the S term of ARGON's ladder (computing the contribution of the stored states to the output first) is already the structure ELITA-1's ladder uses.
- **PolyBLEP / PolyBLAMP for hard sync (optional)**: "Hard sync anti-aliasing" in Settings. Corrects the step at each sync reset, the edges of the slave wave and the corners of the triangle wave. With a non-integer-period signal, the power of components that are not harmonics (aliasing) dropped by about 15–20 dB for saw, pulse, triangle and sine alike. The output is delayed by 1 sample. Off by default. Note: with it off, the old code has a quirk where the slave phase right after a sync reset is off by one sample's worth (f2); it is left as it is so that the default sound does not change. With it on, the reset happens at the correct position.
- **Per-voice variance and slow drift (optional)**: "Voice variance" and "Slow drift" in Settings. Adds a fixed offset per voice number (about 2 / 5 / 9 cents) and a random wander with a time constant of about 3 s (updated every 100 ms) to pitch (OSC1 / OSC2 / sub) and cutoff. It adds to LFO, FM and bend, so they keep working. Off by default.
- **Tidied Patch Parameters**: removed the "copy text" button. The "export .sy1" button, which wrapped onto two lines, is now on one line (button text no longer wraps).
- Added English versions: `README.en.md` and `history.en.md` (language links at the top of each file). The in-app "UPDATED" window shows the Japanese `history.md`.
- Updated the README (Settings, the copy text description). Replaced the screenshot with the current screen (ver 0.5.54) and added images for Settings, the theme window and MIDI input (`docs/settings.png` / `theme.png` / `midi.png`). Fixed outdated statements about the voice count (5), the current state of filter tuning, the file list and the future candidates. Added English versions (`README.en.md`, `history.en.md`).

## ver 0.5.53 — 2026.10.14

- **Tuned the filter to Synth1 recordings**: the filter frq → cutoff mapping is now a log-interpolated table through the measured points (frq 64 ≈ 610 / 80 ≈ 1360 / 96 ≈ 3450 / 112 ≈ 10000 Hz; frq 0–48 are provisional extrapolated values). The per-stage Q at resonance 0 is about −5 dB, which softens the knee (Tone's Q cannot be negative, so the offset is set on the internal biquads). Overall a little darker, and the effect of frq is closer to Synth1.
- **Split engine.js by function** (the sound does not change): `calib.js` (calibration values, curves, POLY / UNI_MAX, the shared state `ELITA.core`) / `worklets.js` / `voice.js` (`Voice.apply` is split into three stages: OSC, filter, LFO/modulation) / `fx.js` / `notes.js` (including the arpeggiator) / `debug.js` / `engine.js` (start-up, global update, public API). Only `<script>` lines were added to `index.html`, and the public API (what is used from `ELITA.engine` / `ELITA.debug` / `ELITA.midi`) is the same. A sweep of the 128 presets and a render of the calibration patches confirmed it is equivalent to before the split.
- **One entry point for parameters** (against state mismatches): the only true state is `ELITA.params`. Added `ELITA.setValue(no, v)` (clamp the value → update the knob → update the engine); MIDI and the Patch Parameters input boxes now just call it. Values are clamped to knobs 0–127, switches 0–1, number boxes min–max, so an out-of-range value can no longer give "display 127, engine 200". `ELITA.check()` checks that the display and the values agree (it can also be used after loading a patch). All 128 standard patches agree, and the sweep is unchanged.
- **Code check and cleanup** (the sound does not change): removed unused variables (`mono` in `debug.js`, `flash` and `t` in `midi.js`, `L` and `X` in `params.js`, `P` in `fx.js`). The arpeggiator line in the debug view said "not implemented"; it now shows the actual settings (type / range / beat / gate).
- **Experimental: ladder filter (4 poles, 24 dB/oct)**: the default is still the previous filter. Open with `?filter=ladder` in the URL (or use `ELITA.engine.filterMode('ladder')` / `('biquad')` in the console) to switch. Fit to the Synth1 recordings (frq 64–112, harmonics at A2/A3/A4): ladder 0.29 dB (mean error), previous 0.91 dB; the ladder fits better with one parameter fewer. A separate frq → fc table is kept (`CUT_TAB_LAD` in `calib.js`). How resonance behaves on Synth1 is not measured; the values are provisional. The average level of the 128 standard patches is about 2.7 dB lower with the ladder. Types other than low-pass 24 dB (HP / BP / 12 dB) stay on the previous filter.
- Check after adding the ladder (the sound does not change): merged the doubled cutoff-table interpolation into one (`interp` in `calib.js`) and removed public items that nothing used (`CUT_TAB` / `CUT_TAB_LAD` / `applyDelay` / `isMono` / `keySync`).
- Updated the README.

## ver 0.5.52 — 2026.10.10

- **MIDI input** (Web MIDI, Chrome / Edge): added a "MIDI ●" button and a settings panel to the right of the patch display (`js/midi.js`). You can play from a sequencer in another tab through a virtual MIDI port.
- Note / velocity, pitch bend (±1–24 semitones; a bend function was added to the engine), sustain (CC64), all notes off (CC120/123), channel selection (OMNI / 1–16).
- **CC MAP and CC learn**: defaults are CC1 → LFO1 amt, CC74 → filter frq, CC71 → filter res. Right-click a knob → "LEARN CC…" to assign any CC. reset / export / import, saved in localStorage.
- **MIDI clock sync**: computes the BPM from the 24 ppqn clock and shows it in the BPM box (on/off in the settings).
- Shows the reception status at the bottom left of the screen. `ELITA.midi.send([...])` in the console lets you test without a device.
- Updated the README.
- **Polyphony 6 → 5, maximum unison voices 4 → 3** (less CPU load; `POLY` / `UNI_MAX` in `calib.js`). Patches with unison num of 4 or more are rounded to 3.
- Internal improvements (the sound does not change): updating when a knob / CC moves went from about 11 ms to about 2.5 ms (the LFO wave and the chorus spread are now set only when they change). The oscilloscope stops redrawing while silent, and MIDI clock no longer triggers screen updates. Removed unused constants.

## ver 0.5.51 — 2026.10.10

- **Click the patch display to pick a patch from the folder directly**: clicking the patch display (LCD) at the bottom shows the `.sy1` files of the selected folder as a list (number, patch name, file name). Click to load. ↑↓ keys move, Enter confirms, Esc or a click outside closes it. "other folder…" at the end of the list lets you pick another folder. With no folder selected, it works like "folder…".
- Bug fix: fixed the error (`allOff`) that appeared when a patch was loaded before sound had started (audio not yet running).
- Updated the README.

## ver 0.5.5 — 2026.10.9

- **Added a footer**: below the oscilloscope, a thank-you to the original "Synth1" (by Daichi / Ichiro Toda) and a link to the official home page (Daichi's Lab). It also states that ELITA-1 is an unofficial look-alike with no relation to the original. The colours follow the theme.
- Added the footer elements to `index.html` and the styles to `css/params.css`.
- **LCD selection list** (version unchanged): clicking the Effect type, Tempo Delay type or Chorus type display now opens a list of choices in place, so you can pick one directly (before, you could only step through them one by one). Right-click and the wheel still switch one at a time. Esc or a click outside closes it. The colours follow the theme.
- Updated the README (acknowledgements).

## ver 0.5.4 — 2026.10.9

- **Implemented the remaining Effect types** (`#78` = 3–9).
  - **deci.** (3): sample-rate and bit-depth reduction (AudioWorklet). ctl1 = frequency, ctl2 = bits, level = mix.
  - **r.m.** (4): ring modulator. ctl1 = modulation frequency, level = mix.
  - **comp.** (5): compressor. ctl1 = compression depth, ctl2 = attack, level = balance with the dry signal.
  - **ph.1–ph.4** (6–9): 1 / 2 / 4 / 6-stage phasers. ctl1 = LFO depth, ctl2 = LFO speed, level = feedback.
- Now every type of the Effect section (`#77`–`#81`) works. The type numbers, curves and ranges are all provisional.
- Removed "(parameter list mock)" from the title tag in `index.html` (the user's version was adopted).
- **Colour theme feature** (version unchanged): 4 standard themes (Classic / Dark / Midnight / Light), a colour picker for each colour, reset, `.json` export and import, saved in the browser. Open it with the "theme" button below Patch Parameters.
  - Moved hard-coded colours into CSS variables (`style.css` / `compact.css` / `params.css` / `history.js` / `log.js`). The knobs (`ui.js`) and the oscilloscope (`scope.js`) also read the variables.
  - New: `css/themes.css`, `js/theme.js`. Two lines added to `index.html`.
- Updated the README.

## ver 0.5.3 — 2026.10.9

- **Extended OSC2 pitch (`#2`) to ±60 semitones** (64 is the centre, rounded to semitones). Supported by the 128 factory sounds (77 → +12, 89 → +24, 102 → +36). Removes the former ±24 limit and the offset where 77 became +13.
- **OSC2 fine (`#3)` is based on 66** (55 factory patches use 66). 1 cent per step (provisional).
- **Extended the Effect type to 10 kinds, 0–9** (ph.1–ph.4 are separate types). deci. / r.m. / comp. / ph.1–4 only passed the signal through at this point.
- Comparison with the ChatGPT version: adopted the OSC2 pitch scale and the type range (0–9). Not adopted: the silent start-up bug (distortion curve NaN), the drive amount having no effect, the #3 base of 81 and the asymmetric #72 curve (no basis).
- Updated the README.

## ver 0.5.2 — 2026.10.9

- **Three distortions in the Effect section** (a.d.1 / a.d.2 / d.d.) implemented (`#77`–`#81`). ctl1 = drive, ctl2 = LPF, level = balance with the dry signal. Placed after the master and before the EQ. References: the official and unofficial Synth1 manuals. Ranges and curves are provisional.
- deci. / r.m. / comp. / phaser not yet implemented (turning them on only passes the signal through). Planned for the next stage.
- Added the state of the effect stages to the debug view (`ELITA.debug.graph()`).
- Updated the README.

## ver 0.5.1 — 2026.10.9

- **Phase** (`#91` osc / `#92` unison) implemented. At 0 the oscillators free-run; otherwise OSC1/OSC2/Sub start from that angle (0–127 = 0–360 degrees) on every note-on. `#92` is added to `#91` only while unison is on (provisional).
- **Unison pitch** (`#85`) implemented. When unison is on and the value is not 24, another layer of OSC1/OSC2 is added, shifted by (value − 24) semitones. The layer is created only when needed (provisional).
- **Unison pan width** (`#84`) implemented. Another set of OSC1/OSC2 is added and the two sets are spread left and right (0 = centre, 127 = full width). An approximation with two groups.
- The left and right signals were being folded down to mono along the way, so the channel count of EQ, tone, Pan, Limiter and Clip was set to 2 (the unison width now reaches the output).
- Updated the README (implemented items; only the Effect section `#77–81` and MIDI-related items remain unimplemented).
- Loading test of the 128 presets: no change in level or errors.

## ver 0.5.0 — 2026.10.8

- **Session log** added (`js/log.js`). "● log" below Patch Parameters starts recording, and "■ save log" saves `elita1-log-date.txt`. It records the notes played, knob changes, patch loads, MML, BPM, output level, errors and the final state (`.sy1` format). It is created only inside the browser and nothing is sent.
- **osc `tune` (`#72`)** implemented. 64 is the centre, ±100 cents on both OSCs (range provisional).
- **osc `det` (`#76`)** implemented. 0–127 raises OSC1 by up to +50 cents (range provisional).
- **OSC2 `track` (`#4`)** implemented. Off makes OSC2 fixed at C4 regardless of the key (pitch / fine are added).
- The screen is centred with a 10 px margin on all sides (`css/params.css`).
- Corrected the filter cutoff comment to the real range (50 Hz–20 kHz). Updated the README (log, implemented items).
- Loading test of the 128 presets: no change in level or errors.

## ver 0.4.0 — 2026.10.5

- **EQ tone** (`#60`) implemented. 64 is flat; raising it brightens, lowering it darkens.
- **Velocity** implemented. The amp vel (`#30`) and the filter vel (`#24`). The on-screen keys change strength with the height you click (weak at the top, strong at the bottom). The PC keyboard is fixed at 0.8, the same sound as before.
- **Patch export**: `export .sy1` in Patch Parameters saves the current panel as a `.sy1` in Synth1 format (`ver=113`, CRLF). Loading and exporting the 128 factory sounds gave matching values.
- **Digit-only input boxes**: only digits can be typed into the Patch Parameters values and the BPM box (BPM is an integer 40–300; only key shift allows a minus sign).
- **Update history display**: clicking "UPDATED" at the top of the screen shows the newest entry of `history.md` (you can also switch to all versions).
- **MML player** added (`js/mml.js`, `ELITA.mml.play / stop / parse`). Clicking the icon at the top left plays a short jingle with the current sound.
- Updated the README (export, MML, EQ tone, Velocity).

## ver 0.3.0 — 2026.10.5

- **Patch Parameters values are now input boxes.** Type a number and press Enter (or click outside the box) to change that parameter. ↑↓ change by ±1 (±8 with Shift), Esc cancels. Out-of-range numbers are clamped, and anything that is not a number reverts. The knob and the sound follow immediately.
- Fixed a bug where the BPM box at the bottom of the screen was not visible (`css/params.css`).
- Fixed the parameter list wrongly showing LFO tempo sync / key sync as "not used".
- Added `history.md` (the work of 0.2.0). Decided how versions are updated (Claude decides, and asks for confirmation before raising).

## ver 0.2.0 — 2026.10.5

- **Arpeggiator implemented** (`#31`–`#34`, `#59`). While ON, the held keys are played in turn in time with the beat (up / down / up&down / random, 1–4 octaves, gate). No latch.
- **Added the BPM box** (bottom of the screen, default 120). Used by the Arpeggiator, the LFO tempo sync and the Delay time.
- **LFO tempo sync / key sync** (`#67`–`#70`) implemented.
- **Delay type / spread / tone** (`#82` / `#83` / `#98`) implemented.
- Verified again with the 128 factory presets. No errors, no clipping. Confirmed the support for the OSC1 wave numbers (0 sine / 1 saw) and the Play mode numbers (1 mono / 2 legato). Added the results to the README.
- While typing in the BPM box, the PC keyboard playing keys no longer react.

## ver 0.1.0 — 2026.10.5

The first version that makes sound with Tone.js.

- Connected the Tone.js engine to the Synth1-style screen (Oscillators / LFO / Amplifier / Filter / Arpeggiator / Effect / EQ・Pan / Tempo Delay / Chorus / Voice). The knobs are managed by Synth1 parameter number.
- 6-voice poly, mono / legato, portamento, unison (up to 4).
- OSC1 / OSC2 (pulse and p/w, sync, ring, noise), Sub oscillator, FM, Mod Envelope.
- Filter (LP12 / LP24 / HP12 / BP12, key track, sat), LFO 1 / 2 (with S&H and random), Chorus, Delay, EQ・Pan.
- Loading `.sy1` patches (one file, or a folder with switching by the ↑↓ keys).
- Playing with the on-screen keys and the PC keyboard, octave switching.
- The parameter list on the right, the oscilloscope, the debug mode (shows the signal path in the console).
- Added the README.

## ver 0.0.1 — 2021.01.30

- Only the frame of the screen (no sound).
