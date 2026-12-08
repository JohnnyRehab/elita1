# ELITA-1 サウンドコア（C++ / Wasm） / Sound core

ver 0.6.51 の音は、Oxo Synth2（MIT）のエンジンを WebAssembly にして 1 つの AudioWorklet で動かしています。
The sound is the Oxo Synth2 engine (MIT) compiled to WebAssembly and run in one AudioWorklet.

| ファイル / File | 内容 / What |
| --- | --- |
| `oxo/` | Oxo Synth2 の `EngineCore`（`std::mutex` の 2 か所のみ変更）。許諾文は `oxo/LICENSE-OxoSynth2` / the engine, license in `oxo/LICENSE-OxoSynth2` |
| `oxo_core.cpp` | ELITA-1 の接続コード（C API）/ the C API glue |
| `build_oxo.sh` | `js/core/oxo_core.wasm` をビルド（Zig、wasm32-wasi）/ builds the Wasm with Zig |
| `NOTICE-OxoSynth2.md` | 出典（コミット）と変更点 / source commit and changes |
| `licenses-wasm/` | 静的リンクされるランタイムのライセンス / licenses of the statically linked runtimes |
| `tests/test_oxo_core.mjs` | Node でのコアの確認 / Node test of the core |
| `tests/test_oxo_page.mjs` | Chromium での実ページの確認（playwright）/ real-page test |
| `tests/test_oxo_nosound.mjs` | 音が出せないときのコンソール表示の確認 / the "No sound" message test |
| `tests/patches/` | テスト用の自作パッチ / own test patches |

ブラウザー側は `js/core/core-engine.js` と `js/core/core-worklet.js` です。予備のエンジンはありません。Wasm / AudioWorklet が使えないときは、音は出ず、コンソールに `[ELITA] No sound: …` が出ます。
Browser side: `js/core/core-engine.js`, `js/core/core-worklet.js`. There is no fallback engine: without Wasm/AudioWorklet there is no sound and the console shows `[ELITA] No sound: ...`.
