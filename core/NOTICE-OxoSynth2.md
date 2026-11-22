# Oxo Synth2 (the sound engine of ELITA-1 ver 0.6.1)

Source: https://github.com/chab/oxo_synth2 , `master` commit `dd4a1291d602573fac38f180cf9556532097c83b` (2026-11-20, "Merge pull request #22 from chab/optim_phase1_2"; fetched 2026-11-22). ver 0.5.7b4 to 0.6.0 used commit `5bce0fddf930b8bea1d7c9ec09cc08bb8f891e8a`.

Statically linked runtimes (libc++, wasi-libc, ...): see `licenses-wasm/`.

`core/oxo/` is the `EngineCore/` directory of Oxo Synth2 (https://github.com/chab/oxo_synth2), MIT License, copyright (c) 2026 Francois Chabloz, (c) 2026 sl23 (Windows version), (c) 2026 Eufex (Linux version) (see `LICENSE-OxoSynth2` in this folder for the exact text).
Files: Synth, Voice, Filter, Envelope, Lfo, Effects, WaveTables, Params, MeasuredTables, LegacyTables, Sy1Codec, Simd (`.hpp`). The other files of `EngineCore/` (patch library, program change, MIDI learn, parameter formatting, text encoding, init patch, offline jobs) are not used here and are not bundled.

Changes made here: `Filter.hpp` and `WaveTables.hpp` no longer use `std::mutex` / `std::lock_guard` (the AudioWorklet is single-threaded and the Wasm target has no threads). Nothing else is changed.

Oxo Synth2 is an independent recreation of Synth1 and is not affiliated with Daichi Laboratory; its numbers were measured from the original plugin's audio output only (clean room). ELITA-1 follows the same rule: study the original only through its audio output and its published interface; never disassemble it and never copy its artwork.

`core/oxo_core.cpp` is ELITA-1's own adapter (a C API for the AudioWorklet). Build: `core/build_oxo.sh` (zig, target wasm32-wasi, no SIMD).
