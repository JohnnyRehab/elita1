# 第三者のコードと素材 / Third-party notices

ELITA-1 本体のコードとドキュメントは MIT License です（[LICENSE](LICENSE)）。次の第三者のコードを含み、それぞれ下記のライセンスに従います。大部分は MIT License で、Wasm に静的リンクされるランタイムは Apache-2.0 with LLVM Exceptions と BSD-2-Clause を含みます。どれも、配布するときに著作権表示と許諾文を残す必要があります（このファイルとリンク先がそれを兼ねています）。

The ELITA-1 code and documentation are under the MIT License ([LICENSE](LICENSE)). The third-party code listed below is included under its own license. Most are MIT-licensed; the runtimes statically linked into the Wasm also include Apache-2.0 with LLVM Exceptions and BSD-2-Clause. In every case the copyright notice and permission notice must be kept when redistributing (this file and the files it points to do that).

| 名前 / Name | 版 / Version | 場所 / Where | 著作権 / Copyright | 出典 / Source |
| --- | --- | --- | --- | --- |
| NexusUI（コードは同梱していません） | 2.1.6 | `js/knob.js`（ver 0.6.3 から。NexusUI の `Dial` の描画（形と円弧の計算）を参考に、ELITA-1 用に書き直したもの。ver 0.6.2 までは `js/NexusUI.js` を無改変で同梱） | 著者: Benjamin Taylor（`package.json`。上流に LICENSE ファイルはなく、`"license": "MIT"` の宣言のみ） | https://nexus-js.github.io/ui/ |
| destyle.css | 2.0.2 | `css/reset.css`（ファイル先頭の表記による） | © 2019 Nicolas Cusan | https://github.com/nicolas-cusan/destyle.css |
| Oxo Synth2 | `master` のコミット `dd4a1291d602573fac38f180cf9556532097c83b`（2026.11.20。取得: 2026.11.22） | `core/oxo/`（`EngineCore`。`std::mutex` の 2 か所のみ変更。詳細は `core/NOTICE-OxoSynth2.md`）。標準のサウンドエンジン（ver 0.5.7b4 から。ver 0.6.1 で上記のコミットに更新） | © 2026 Francois Chabloz、© 2026 sl23（Windows 版）、© 2026 Eufex（Linux 版）（`core/oxo/LICENSE-OxoSynth2`） | https://github.com/chab/oxo_synth2 |
| C++ / Wasm ランタイム（libc++ / libc++abi / libunwind / compiler-rt / wasi-libc） | Zig 0.17.1 に同梱のもの | `js/core/oxo_core.wasm` に静的リンク。ライセンス全文は `core/licenses-wasm/` | LLVM Project（Apache-2.0 with LLVM Exceptions）、wasi-libc の各作者（Apache-2.0 / MIT / BSD-2-Clause）、Zig contributors（MIT） | https://llvm.org/ , https://github.com/WebAssembly/wasi-libc |

`js/core/oxo_core.wasm` は `core/oxo/`（Oxo Synth2）と `core/oxo_core.cpp`（ELITA-1 の接続コード）を、上記のランタイムと静的リンクしたものです（ビルド: `core/build_oxo.sh`）。

The Wasm binary `js/core/oxo_core.wasm` statically links the runtimes listed above; their license texts are in `core/licenses-wasm/`.

## 素材と名称 / Assets and names

- **Synth1:** 「Synth1」は Ichiro Toda 氏（Daichi's Lab）の製品名です。ELITA-1 は非公式のプロジェクトで、作者・配布元とは関係がありません。Synth1 のコードと画像は含んでいません。パッチ（`.sy1`）は、ELITA-1 のために新しく作った内蔵 32 音色（`patches/`。MIT License、作成には Claude が関わっています）と、テスト用の 2 本（`core/tests/patches/`）だけで、Synth1 のバンクや第三者のパッチは含みません。Synth1 のパッチは作者に権利があるため、許可なく再配布しないでください。
- **`img/e1.png`:** ELITA-1 のアイコンです。MIT License の対象外で、再利用する場合は作者の意向に従ってください。
- **AI の支援:** `img/triangle.svg` は ELITA-1 用に作った素材で、MIT License の対象です。`img/e1.png` と `img/triangle.svg` には、Claude（Anthropic）が作成に関わったことを示すコンテンツ認証情報（C2PA）が埋め込まれています。AI が作った成果物の著作権の扱いは国や地域で異なります。

## ライセンス全文 / License texts

### NexusUI — MIT License

ver 0.6.3 から NexusUI のコードは同梱していません。ただし `js/knob.js` は NexusUI の `Dial` の描画を参考に書き直したものなので、念のため NexusUI の許諾文をここに残しています。

上流のリポジトリと npm パッケージには LICENSE ファイルがなく、`package.json` の `"license": "MIT"` と著者名（Benjamin Taylor）だけが示されています。著作権の年と名義は上流に記載がないため、ここでは書いていません。標準の MIT License の許諾文は次のとおりです。

Since ver 0.6.3 no NexusUI code is bundled. `js/knob.js` was, however, written after the drawing of the NexusUI `Dial`, so the NexusUI permission notice is kept here as a precaution.

The upstream repository and npm package ship no LICENSE file; only `"license": "MIT"` and the author name (Benjamin Taylor) are given in `package.json`. No copyright year or holder line is published upstream, so none is stated here. The standard MIT License terms:

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### destyle.css — MIT License

```
MIT License

Copyright (c) 2019 Nicolas Cusan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

