# ELITA-1

**日本語** | [English](README.en.md)

> **ご注意（必ずお読みください）**
> - **ELITA-1 は、Synth1 の公式製品ではありません。** 「Synth1」は Ichiro Toda 氏（Daichi's Lab）の製品名で、本プロジェクトは作者・配布元とは無関係の、非公式のプロジェクトです。Synth1 のコード・画像・パッチは含んでいません。
> - **音のエンジンには [Oxo Synth2](https://github.com/chab/oxo_synth2)（MIT License、© 2026 Francois Chabloz）を使用しています。** 本プロジェクトは Oxo Synth2 の作者とも無関係で、作者による承認や推奨を受けたものではありません。著作権表示とライセンス全文は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) と [core/NOTICE-OxoSynth2.md](core/NOTICE-OxoSynth2.md) にあります。

Synth1 のパッチ（`.sy1`）をブラウザで試聴するための、フリーのシンセサイザーです。
画面は自前の HTML / SVG / CSS、音は Oxo Synth2 のエンジン（C++ を WebAssembly にしたもの）です。

**現在のバージョン: ver 0.6.7（試験版）** ／ 更新内容: [history.md](history.md)（英語版 [history.en.md](history.en.md)）

> Synth1 に近づけることが目的ですが、実機との比較はまだしていません。完全に同じ音にはなりません。
> ブラウザーが AudioWorklet / WebAssembly に対応していないときは、音が出ません（コンソールに理由が出ます）。

![ELITA-1](docs/screenshot.png)

画面は、左が音色パネル（つまみ・鍵盤・波形）、右がボタン（Settings / Theme / Export）とシーケンサーです。

| テーマ | MIDI 入力 |
| --- | --- |
| ![テーマ](docs/theme.png) | ![MIDI 入力](docs/midi.png) |

| シーケンサー（MML） | シーケンサー（MIDI ファイル） |
| --- | --- |
| ![MML](docs/seq-mml.png) | ![MIDI ファイル](docs/seq-midi.png) |

![キーコンフィグ](docs/keyconfig.png)


## 特長

- Synth1 風のパネル（Oscillators / LFO / Amplifier / Filter / Arpeggiator / Effect / EQ・Pan / Tempo Delay / Chorus / Voice）
- ポリフォニック（mono / legato、portamento、unison に対応）
- `.sy1` パッチの読み込み（1 ファイル、またはフォルダ）と書き出し
- 画面の鍵盤、PC キーボード、MIDI 機器で演奏
- **シーケンサー**（MML と、MIDI ファイルの 1 トラック）
- 配色テーマ 4 種、出力波形の表示、更新履歴の表示
- 音のエンジンは Oxo Synth2 のコア（C++ → Wasm）だけです。詳しくは [core/README.md](core/README.md)

## 使い方

### 起動

ビルドは不要です。簡易サーバーで開いてください（`file://` で直接開くと、ブラウザによっては動きません）。

```bash
cd elita1
python3 -m http.server 8000
# ブラウザで http://localhost:8000/ を開く
```

必要なものはすべて同梱しているので、ネットワークなしで動きます。
画面を一度クリックするか鍵盤を押すと、音が出ます（ブラウザの自動再生の規制のため）。

### 演奏

| 操作 | 内容 |
| --- | --- |
| 画面の鍵盤をクリック | 発音 |
| `A W S E D F T G Y H U J K O L P` | 鍵盤（既定。変更できます） |
| `Z` / `X`（または `<` `>` ボタン） | オクターブ 下げる / 上げる |
| `↑` / `↓` | 次 / 前のパッチ |

Settings や他のウィンドウが開いているあいだは、PC キーで音は鳴りません。

### パッチ

- `file` ボタン、または `.sy1` のドラッグ＆ドロップで 1 つ読み込みます。
- 起動時は、内蔵の 32 音色の 1 番（Glass Needle）が選ばれています。
- `folder…` ボタンで、`.sy1` の入ったフォルダを指定します（直下のみ、名前順）。
- 切り替えは `↑` / `↓`、画面の ▲▼、またはパッチ表示（LCD）のクリック（一覧から選べます）。

### Export（`.sy1` の書き出し）

右上の「Export」で、今のパネルの状態を `名前.sy1` として保存します。

- 形式は Synth1 と同じ（`ver=113`、#0〜#98）です。
- パッチ名とファイル名は ASCII のみです（日本語などは `_` になります）。
- ファクトリー 128 音色の「読み込み → 書き出し」で、値が一致することを確認しています。本物の Synth1 での読み込みは未確認です。

### つまみ

- 上下ドラッグで変更、ホイールで ±1（Shift で ±8）
- ダブルクリックで既定値に戻す
- Effect / Delay / Chorus の type は、クリックで選択リストが開きます

### シーケンサー

画面の右側に、常に表示されます。パネルの音色で鳴ります（Arpeggiator がオンでも、分解されません）。

- **MML タブ**: MML を書いて Play / Stop。Loop をオンにすると、終わりから繰り返します。「Examples」でサンプル（Strings / Lead / Bass / Piano / Pluck / Drums など）を読み込めます。「?」で書き方の一覧が開きます。
- **MIDI file タブ**: 「Open .mid」で標準 MIDI ファイル（format 0 / 1）を読み込み、一覧から **1 つのトラック**を選んで Play します。
  - 一覧には、名前・チャンネル・音符数・音域が出ます（ドラムは `[drum]`）。
  - 1 つのトラックに複数チャンネルがあるときは、Channel で絞れます。
  - BPM from file: オンならファイルのテンポで鳴らします。オフなら BPM 欄の値です。
  - Pitch bend: 既定はオフです。
  - 読まないもの: CC、プログラムチェンジ、SysEx。読めないもの: SMPTE、format 2、4MB 超のファイル。
- ファイルはこのページの中で読むだけで、どこにも送りません。
- MML の書き方: [docs/mml.md](docs/mml.md)（英語版 [docs/mml.en.md](docs/mml.en.md)）

### MIDI 入力

パッチ表示の右の「MIDI ●」で、設定パネルが開きます（Chrome / Edge のみ。Safari は非対応）。初回は MIDI 利用の許可が求められます。

- **device / channel**: 入力機器と、OMNI または 1〜16 を選びます。
- **pitch-bend range**: ±1〜±24 半音。**velocity → amp**: ベロシティを音量に反映します。
- **clock → BPM sync**: MIDI クロックから BPM を算出し、BPM 欄に反映します。
- **CC MAP**: 初期値は CC1 → LFO1 amt、CC74 → filter frq、CC71 → filter res、CC64 → サステイン。つまみを右クリック →「LEARN CC…」を選び、機器の CC を動かすと割り当てられます。
- 受け取るもの: ノート、ベロシティ、ピッチベンド、CC、全ノートオフ、クロック。
- 設定はこのブラウザに保存されます。機器なしの試験は、コンソールの `ELITA.midi.send([0x90,60,100])` でできます。

別タブのシーケンサー（Web アプリ）から鳴らすには、仮想 MIDI ポート（macOS は「IAC ドライバ」、Windows は loopMIDI など）を作り、同じポートを指定します。
Strudel から鳴らす方法は [STRUDEL_BRIDGE.md](STRUDEL_BRIDGE.md) にあります。

### Key config（PC キーの割り当て）

Settings の「Key config…」を開きます。

- 25 鍵と、オクターブ、パッチ切り替え、全ノートオフに、好きなキーを割り当てられます。
- 鍵盤の図（または機能の行）をクリックし、割り当てたい PC キーを押します。`Esc` で中止、`Delete` / `Backspace` で消します。
- プリセット: ELITA（既定）/ DAW style。「reset to default」で既定に戻ります。
- 「export .json」「import .json」で保存・共有できます。割り当てはこのブラウザに保存され、どこにも送信しません。
- キーは物理キーで識別するので、キーボード配列や日本語 IME の状態に左右されません。

### Theme（配色）

右上の「Theme」で、配色のウィンドウが開きます。

- 標準は Classic / Dark / Midnight / Light の 4 つ。クリックですぐ切り替わります。
- 約 30 色を、カラーピッカーで 1 色ずつ変えられます。「export .json」「import .json」で共有できます。
- 設定はこのブラウザに保存され、どこにも送信しません。
- 自分のテーマを足すには、`css/themes.css` に `:root[data-theme="名前"]{ ... }` を書き、`js/theme.js` の `THEMES` に名前を加えます。

## 構成

```
elita1/
├── index.html          メイン画面（パネル・鍵盤・波形・シーケンサー）
├── core/               C++ の DSP コア（Oxo Synth2 の `oxo/` と接続コード）、ビルドスクリプト、テスト
├── css/                style / compact / layout（画面の配置）/ seq（シーケンサー）/ themes（配色）ほか
├── patches/            内蔵パッチ 32 音色（ELITA-1 用に新しく作ったもの。説明は `patches/README.md`）
├── docs/               スクリーンショットと MML の説明（mml.md / mml.en.md）
├── img/                アイコン（e1.png）と波形アイコン
└── js/
    ├── loader.js       ブラウザーの対応を確かめ、スクリプトを順に読み込む
    ├── core/           Wasm コアのブラウザー側（core-engine.js、core-worklet.js、oxo_core.wasm）
    ├── ui.js, knob.js  画面とつまみ
    ├── keys.js, keymap.js, keyconfig.js   鍵盤と、PC キーの割り当て
    ├── patches.js      フォルダ指定とパッチ切り替え
    ├── midi.js         MIDI 入力
    ├── mml.js          MML プレーヤー
    ├── smf.js          MIDI ファイルの解析
    ├── seq.js          シーケンサーの画面と再生
    ├── export.js       Export（.sy1 の書き出し）
    ├── theme.js, settings.js, history.js, scope.js, bpm.js   テーマ・設定・履歴・波形・BPM
    └── bridge.js       Strudel からの受信（STRUDEL_BRIDGE.md）
```

### 仕組み

画面（`ui.js`）は、つまみを Synth1 のパラメータ番号（0〜98）で管理し、`window.ELITA` として公開します。

```js
ELITA.params          // 現在値 { 番号: 値 }
ELITA.setValue(no, v) // 値を設定してエンジンにも通知
ELITA.loadSy1(text)   // .sy1 のテキストを読み込む
ELITA.exportSy1()     // 今の状態を .sy1 のテキストにする
ELITA.mml.play(text)  // MML を演奏（ELITA.mml.stop() で停止）
```

音源は C++ / Wasm コアだけで、1 つの AudioWorklet の中で動きます。ボイス、ポルタメント、unison、アルペジエーター、エフェクトは、すべてコアの中です。ボイス数はパッチの poly 値（最大 32）、unison は最大 8 本です。

信号経路:

```
[OSC1 | OSC2 | RING | SYNC | NOISE | SUB] → Filter（+Filter Env） → Sat → Amp（+Amp Env） → ボイス合算
  → Master → EQ → Chorus → Delay → Pan → Limiter → SoftClip → 出力
LFO1 / LFO2（全ボイス共通）、Mod Envelope（ボイスごと）が、ピッチ / フィルター / アンプ / P/W / FM を変調
```

`.sy1` は、1 行目がパッチ名、2 行目が `color=…`、3 行目が `ver=…`、以降が `番号,値` の行です。足りない項目は既定値で補います。

## 既知の課題・制限

- 本物の Synth1 との比較は、これからです。
- Safari と Firefox での動作は未確認です（Node と Chromium では自動テストをしています）。
- MIDI 入力は Web MIDI 対応のブラウザーのみです。MIDI 出力とプログラムチェンジは未対応です。
- 画面は 1368 × 830 ほどのパソコン画面を想定しています。スマートフォンでも開けますが、最適化はしていません。
- シーケンサーは、パネルの 1 つの音色ですべてを鳴らします（パートごとの音色はありません）。

## 今後の候補

- Safari / Firefox での確認と、本物の Synth1 の録音との比較
- MIDI のプログラムチェンジでパッチ切り替え、MIDI 出力
- スペクトラム表示

## 謝辞

ELITA-1 は、Daichi（Ichiro Toda）氏のソフトシンセ **Synth1** を手本にしています。音と設計に敬意を表します。Synth1 の公式ページ: [Daichi's Lab – Synth1](https://daichilab.sakura.ne.jp/softsynth/index.html)。同じ謝辞を、画面の下にも表示しています。

## 使用ライブラリ

- **音のエンジン: [Oxo Synth2](https://github.com/chab/oxo_synth2)（MIT License、© 2026 Francois Chabloz）。** `EngineCore/` を `core/oxo/` に同梱し（変更は `std::mutex` を外した 2 か所だけ）、`core/oxo_core.cpp` で AudioWorklet につなぎます。Wasm は libc++ を含めて zig でビルドします
- NexusUI 2.1.6（MIT License）: コードは同梱していません。`js/knob.js` が Dial の描画を参考にしているため、許諾文だけ残しています
- [destyle.css](https://github.com/nicolas-cusan/destyle.css) 2.0.2（MIT License）

著作権表示とライセンス全文は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) にあります。

## ライセンスと注意

- **ELITA-1 のコードとドキュメントは MIT License です**（[LICENSE](LICENSE)）。同梱している第三者のコードは、それぞれのライセンスに従います（[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)、`core/oxo/LICENSE-OxoSynth2`、`core/NOTICE-OxoSynth2.md`、`core/licenses-wasm/`）。再配布するときは、これらのファイルを残してください。
- **Synth1 のパッチ（`.sy1`）は、それぞれの作者に権利があります。** 許可なくリポジトリに含めて再配布しないでください。本リポジトリのパッチは、ELITA-1 のために新しく作った内蔵 32 音色（`patches/`）と、テスト用の 2 本（`core/tests/patches/`）だけです。Synth1 のバンクや第三者のパッチは含んでいません。
- **Oxo Synth2 の名称とアイコンは MIT License の対象外です**（Oxo 側の README による）。ELITA-1 はこれらを使いません。コードの取り込みは MIT の条件（著作権表示と許諾文を残す）で行っており、Oxo Music とは関係ありません。
- **クリーンルームの原則:** Synth1 は、音声出力と公開されているインターフェース（`.sy1` の形式など）だけで調べます。実機のバイナリを逆アセンブルしたり、画面の画像を複製したりしません。Oxo もこの原則で作られているとしています。
- 「Synth1」は、作者（Ichiro Toda 氏）の製品名です。本プロジェクトは非公式であり、作者・配布元とは関係ありません。
- `img/e1.png` は本プロジェクト用のアイコンです。MIT License の対象外で、再利用する場合は作者の意向に従ってください。`img/e1.png` と `img/triangle.svg` には、Claude（Anthropic）が作成に関わったことを示す情報（C2PA）が埋め込まれています。
