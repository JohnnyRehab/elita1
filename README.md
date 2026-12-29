# ELITA-1

**日本語** | [English](README.en.md)

> **ご注意（必ずお読みください）**
> - **ELITA-1 は、Synth1 の公式製品ではありません。** 「Synth1」は Ichiro Toda 氏（Daichi's Lab）の製品名で、本プロジェクトは作者・配布元とは無関係の、非公式のプロジェクトです。Synth1 のコード・画像・パッチは含んでいません。
> - **音のエンジンには [Oxo Synth2](https://github.com/chab/oxo_synth2)（MIT License、© 2026 Francois Chabloz）を使用しています。** 本プロジェクトは Oxo Synth2 の作者とも無関係で、作者による承認や推奨を受けたものではありません。著作権表示とライセンス全文は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) と [core/NOTICE-OxoSynth2.md](core/NOTICE-OxoSynth2.md) にあります。

Synth1 のパッチ（`.sy1`）をブラウザで試聴するための、フリーのシンセサイザー。
画面は自前の HTML / SVG / CSS、音は Oxo Synth2 のエンジン（C++ を WebAssembly にしたもの）で作っています。

> **ver 0.6.51（試験版）:** 音のエンジンは、実機 Synth1 の出力を計測して作られた [Oxo Synth2](https://github.com/chab/oxo_synth2)（MIT）のエンジンだけです。Synth1 に近づけることが目的ですが、実機との比較は未実施で、完全に同じ音にはなりません。ver 0.6.0 で、旧 Tone.js エンジンと関連ファイルを削除しました。ブラウザーが AudioWorklet / WebAssembly に対応していないときは、音が出ず、コンソールにその旨が出ます。

現在のバージョン: **ver 0.6.51**（更新内容は [history.md](history.md)、英語版は [history.en.md](history.en.md)）

![ELITA-1](docs/screenshot.png)

| テーマ | MIDI 入力 |
| --- | --- |
| ![テーマ（Dark）](docs/theme.png) | ![MIDI 入力](docs/midi.png) |

Settings の「Key config…」で、PC キーの割り当てを変えられます（下の画像）。

![Key config](docs/keyconfig.png)


## 特長

- Synth1 風の画面（Oscillators / LFO / Amplifier / Filter / Arpeggiator / Effect / EQ・Pan / Tempo Delay / Chorus / Voice）。MIDI 部は省略したコンパクト版
- ポリフォニック（mono / legato、portamento、unison に対応）。ボイス数はパッチの poly 値（`#94`）に従い最大 32、unison は最大 8 本
- `.sy1` パッチの読み込み（1 ファイル、またはフォルダを指定して ↑↓ キーで切り替え）
- 画面下の鍵盤と PC キーボードで演奏（オクターブ切替あり）。外部の MIDI 機器やシーケンサーからも演奏可能（MIDI 入力、CC ラーン、クロック同期）
- 出力波形のオシロスコープ表示
- **サウンドエンジン**: **Oxo Synth2 のコア（C++ → Wasm）** です。音声処理の全てが 1 つの AudioWorklet 内で動きます。切り替えの項目はなく、予備のエンジンもありません。ブラウザーが AudioWorklet / WebAssembly に対応していないときは、画面は動きますが音は出ません（その旨をコンソールと Settings に出します）。詳しくは [core/README.md](core/README.md)
- **Settings**: 値のドラッグ方向、キーボード設定など。サウンドエンジンの選択はありません（標準は Oxo Synth2 のコアです）
- **テーマ**: 配色 4 種と、色ごとの編集・書き出し・読み込み
- **MIDI 入力**（CC ラーン、MIDI クロックで BPM 同期）、セッションログ、`.sy1` の書き出し
- 画面上部の「UPDATED」をクリックすると、`history.md` の最新の更新内容が見られます（`show all` で全履歴）。
- 画面右側に、パッチの全パラメーターを文字で一覧表示（変更した項目を強調、`changed only` で絞り込み）。**値の欄は入力欄になっていて、数字を打って Enter（または欄の外をクリック）で、そのパラメーターを変更できます**。↑↓ で ±1（Shift で ±8）、Esc で取り消し。範囲外の数字は範囲内に丸め、入力できるのは数字だけです（文字や記号は入りません。マイナス記号は key shift のみ）。つまみや音にもすぐ反映されます

## 使い方

### 起動

ビルドは不要です。ただし `file://` で直接開くとブラウザによっては制限があるため、簡易サーバー経由を推奨します。

```bash
cd elita1
python3 -m http.server 8000
# ブラウザで http://localhost:8000/index.html を開く
```

Wasm コアなど必要なものはすべて同梱しているので、ネットワーク接続なしで動きます。

画面内を一度クリックするか鍵盤を押すと、オーディオが始まります（ブラウザの自動再生規制のため）。

### 演奏

| 操作 | 内容 |
| --- | --- |
| 画面下の鍵盤をクリック | 発音 |
| `A W S E D F T G Y H U J K O L P` | 鍵盤（C から 1 オクターブ半。既定。変更できます） |
| `Z` / `X`（または `<` `>` ボタン） | オクターブ下げる / 上げる（C3〜C5 の表記が切り替わります） |
| `↑` / `↓` | 次 / 前のパッチ |

キー割り当ては Settings の「Key config…」で変更できます（次の節）。設定や他のウィンドウが開いているあいだは、PC キーで音は鳴りません。

### パッチの読み込み

- `file` ボタン、または `.sy1` ファイルのドラッグ＆ドロップで 1 つ読み込み
- 起動すると、内蔵の 32 音色が一覧に入り、1 番（Glass Needle）が選ばれた状態で始まります（パッチ表示のクリック、または ↑↓ キーで切り替えられます）
- `folder…` ボタンで `.sy1` の入ったフォルダを指定（直下のみ、名前順）

フォルダ指定後のキー操作:

| キー | 動作 |
| --- | --- |
| `↑` | 次のパッチ |
| `↓` | 前のパッチ |

端まで行くと反対側に回り込みます。画面の ▲▼ ボタンも同じ向きです（▲ が次、▼ が前）。
Chrome / Edge ではフォルダ選択ダイアログ、Firefox / Safari ではフォルダのアップロード画面になります。ページを再読み込みするとフォルダ指定はやり直しです。

### パッチの書き出し（エクスポート）

右側 Patch Parameters の `export .sy1` ボタンで、今のパネルの状態を Synth1 の `.sy1` ファイルとして保存できます（名前を聞かれ、`名前.sy1` としてダウンロードされます）。

- 形式は Synth1 のファイルと同じ（改行は CRLF、番号順はファクトリーパッチと同じ並び）。`ver=113` で、#0〜#98 を書き出します。
- ver 105 以下のパッチ（ファクトリーはすべて該当）は、読み込み時に実機 Synth1 が読み込み後に表示する値へ変換します（`#21`、`#37`、`#16` / `#18` / `#26` / `#28`、`#54`、`#55`。詳しくは history.md の 0.5.59）。そのため、書き出しは実機が保存する値と一致します。ver 106〜112 は変換しません（実機の挙動が未確認）。
- 読み込んだパッチにあって画面にないもの（`#40`, `#50`, `#51`, `#86`〜`#89`）は、そのまま書き戻します。
- パッチ名とファイル名は ASCII のみです（日本語などは `_` になります）。Synth1 が名前を OS の文字コードで読むためです。
- ファクトリー 128 音色を「読み込み → 書き出し」して、値がすべて一致することを確認しています。ただし、書き出したファイルを本物の Synth1 で読み込む確認は、まだできていません。

### MML（アイコンのジングルと、コンソールからの演奏）

画面左上のアイコン（`e1.png`）をクリックすると、今のパネルの音（読み込んだパッチ）で、短いジングルが MML で鳴ります。
将来 MML で ELITA-1 を駆動するための土台として、`ELITA.mml` を用意しています（`js/mml.js`）。

```js
ELITA.mml.play("t120 o4 l8 cdefgab>c")   // 演奏（もう一度呼ぶと、前の演奏を止めて最初から）
ELITA.mml.stop()                          // 停止
ELITA.mml.parse(text)                     // 音は出さず {events, duration, warnings} を返す
```

| 書き方 | 意味 |
| --- | --- |
| `c d e f g a b` | 音符。`+` / `#` で半音上、`-` で半音下。続けて長さ（4 = 4 分、8 = 8 分…）と付点 例: `c+8.` `e-4` |
| `r` | 休符 |
| `&` | タイ。同じ高さの次の音につなぐ 例: `c4&c8` |
| `l8` | 既定の長さ |
| `o4` | オクターブ（`o4 c` = 中央のド = MIDI 60）。`>` で 1 つ上、`<` で 1 つ下 |
| `t120` | テンポ（既定は BPM 欄の値） |
| `v12` | ベロシティ 0〜15（既定 12 = 0.8） |
| `q6` | ゲート 1〜8（8 = 音の長さいっぱい、既定 8） |
| `'ceg'4` | 和音（全部同時、長さは 1 つ） |
| `[ ... ]3` | くり返し（数字なしは 2 回） |
| `;` | トラックの区切り（同時に鳴らす） |
| `//` | 行末までコメント |

音は `engine.rawOn` / `rawOff` で鳴らすので、Arpeggiator がオンでも、MML の音は分解されません。同時に鳴る数はボイス数（パッチの poly 値、最大 32）までで、超えると古い音から切れます。和音のタイは未対応です。

### つまみの操作

- ドラッグ（上下）で値を変更、マウスホイールで ±1（Shift で ±8）
- ダブルクリックで既定値に戻す
- 画面下のパッチ表示（LCD）をクリックすると、選択中のフォルダ内のパッチを一覧から直接選べます（フォルダ未選択のときはフォルダ選択）。↑↓ で移動、Enter で決定、Esc で閉じる
- LCD 風のボタンは、クリックで次へ、右クリックで前へ、ホイールでも切り替え。Effect / Delay / Chorus の type はクリックすると選択リストが開き、直接選べます（右クリックとホイールは従来どおり 1 つずつ）

### Patch Parameters の収納

Patch Parameters の見出しの右にある **－ ボタン**を押すと、一覧が細い帯になります（置き場所が左右のときは縦の帯、下のときは横の帯）。帯の **＋ ボタン**で元に戻ります。帯には、初期値から変えたパラメーターの数も出ます。メインパネルの位置は変わりません。

収納の状態そのものは保存しません。ページを開くと、いつも開いた状態から始まります。ただし、画面（またはウィンドウ）の幅が 1000px より狭いときは、Settings の「Narrow screens」が「Start folded」（初期値）なら、畳んだ状態から始まります。

一覧の置き場所は、Settings の「Patch Parameters position」で **Left / Right / Below** から選べます（選んだ値は保存されます）。スマホやタブレットでは、Left にすると一覧がページの先頭側に来ます。Below にすると、メインパネルの下に同じ幅で並ぶので、横にスクロールする必要がなくなります。

### 値のドラッグ編集（Patch Parameters）

右側 Patch Parameters の数値欄は、入力のほかに、**数値欄の上でマウスをドラッグして値を変えられます**。欄の右にある `↔`（または `↕`）の印と、ポインターの形が目印です。

- 向きは Settings の「Value drag」で選びます: **左右（右へ引くと増える）**（初期値）/ **上下（上へ引くと増える）** / **オフ**。選んだ向きは保存されます
- Shift を押しながらドラッグすると、4 倍の速さで動きます
- 数値欄をただクリックしたときは、これまで通り入力できます（ドラッグ量が 3 ピクセル未満なら、ドラッグとは見なしません）
- **フォーカス:** Settings の「Value box focus」が **Click only**（初期値）のときは、ドラッグしても数値欄にキーボードのフォーカスが入らないので、ドラッグ中も、離したあとも、PC キーで演奏できます。数値を打ち込みたいときは、数値欄を動かさずにクリックします（このとき PC キーは演奏されず、入力になります）。**Always** にすると、押した時点でフォーカスが入ります（以前の動作。ほかの場所をクリックするまで PC キーは鳴りません）
- **マウスホイール:** Settings の「Mouse wheel on values」を **On** にすると、数値欄にポインターを重ねてホイールを回すだけで値が変わります（1 ノッチ = 1、Shift を押すと 8。上へ回すと増える）。フォーカスは要りません。初期値は **Off** です。On の間は、数値欄の上ではホイールで一覧がスクロールしません（ラベルの上かスクロールバーで動かします）
- wave や on/off のように段数が少ない項目は、1 段あたりの距離を長くしてあります

### MIDI 入力（別のアプリやタブのシーケンサーから演奏）

パッチ表示の右にある「MIDI ●」を押すと設定パネルが開きます（Chrome / Edge のみ。Safari は Web MIDI 非対応）。初回は MIDI 利用の許可が求められます。

- **device**: MIDI 入力デバイスを選びます。別タブのシーケンサー（Web アプリ）から鳴らすには、仮想 MIDI ポート（macOS は「IAC ドライバ」、Windows は loopMIDI など）を作り、シーケンサーの出力と ELITA-1 の入力に同じポートを指定します。
- **channel**: OMNI または 1〜16。**pitch-bend range**: ±1〜±24 半音（パッチの `#40` を書き換えます。パッチを読み込むと、そのパッチの値に戻ります。書き出しにも反映されます）。**velocity → amp**: ベロシティを音量に反映。
- 受信するもの: ノート、ベロシティ、ピッチベンド、CC（下記）、CC120 / CC123（全ノートオフ）、MIDI クロック。
- **CC MAP**: 初期値は CC1 → LFO1 amt、CC74 → filter frq、CC71 → filter res、CC64 → サステイン。つまみを右クリック →「LEARN CC…」を選び、MIDI 機器の CC を動かすと割り当てられます（Esc で中止）。reset / export / import ができます。設定と割り当てはこのブラウザに保存されます。
- **clock → BPM sync**: MIDI クロック（24 ppqn）から BPM を算出して BPM 欄に反映します（整数に丸めます）。
- 画面左下に受信状況（デバイス、最後のメッセージ、クロックの BPM）を表示します。コンソールの `ELITA.midi.send([0x90,60,100])` で、機器なしでもテストできます。

### セッションログ（どんな音を出したかを記録して共有）

Patch Parameters 下部の「● log」を押すと記録が始まり、「■ save log」を押すと `elita1-log-日時.txt` が保存されます。
記録内容: 弾いた音（音名・ベロシティ・ボイス）、つまみの変更（番号・名前・前後の値）、パッチ読み込み（既定値と違う項目）、MML の演奏、BPM、
約 0.25 秒ごとの出力レベル、エラー、最後の状態（`.sy1` 形式）。ログはブラウザ内で作られ、どこにも送信されません。
開発者に音の状況を伝えたいときは、この txt を添付してください。

### キーコンフィグ（PC キーの割り当て）

Settings の「Key config…」で、ウィンドウが開きます。
- 25 鍵すべて（C3〜C5）と、オクターブ下げる / 上げる、次 / 前のパッチ、全ノートオフに、好きなキーを割り当てられます。
- 鍵盤の図（または機能の行）をクリックし、割り当てたい PC キーを押します。音の鍵は、続けて次の鍵の入力待ちになります。`Esc` で中止、`Delete` / `Backspace` でその割り当てを消します。
- すでに別の機能に使っているキーを押すと、そのキーは新しい場所に移ります（元の割り当ては空になります）。
- プリセット: ELITA（既定、A W S E …）/ DAW style（Z S X D C V …、Q 2 W 3 E …、オクターブは ← →）。「reset to default」で既定に戻します。
- 使えないキー: Shift / Ctrl / Alt / Meta、Esc、Tab、Enter、Space、Backspace、Delete、F キー、ロック系。ウィンドウ操作と衝突するためです。
- 「export .json」「import .json」で保存と共有ができます。割り当てはこのブラウザに保存されます（`localStorage`、`elita1-keys`）。どこにも送信しません。
- 仕組み: キーは物理キー（`KeyboardEvent.code`）で識別するので、キーボード配列や日本語 IME のオン・オフに左右されません。表示のラベルは、使えるブラウザでは実際の配列の文字になります。`js/keymap.js` がデータ、`js/keyconfig.js` がウィンドウです。
- 「Settings の reset to defaults」ではキー割り当ては戻りません。

### テーマ（配色の切り替えと編集）

Patch Parameters 下部の「theme」ボタンで、配色のウィンドウが開きます。
- 標準テーマは 4 つ: Classic（元の配色）、Dark、Midnight、Light。クリックで即座に切り替わります（再読み込み不要）。
- 色ごとのカラーピッカー（約 30 色）で、1 色ずつ変えられます。変えた色には「•」がつきます。「reset colours」でテーマの色に戻します。
- 「export .json」で配色をファイルに保存、「import .json」で読み込み（他の人と共有できます）。
- 選んだテーマと変更した色は、このブラウザに保存されます（`localStorage`）。どこにも送信しません。
- 仕組み: 色はすべて CSS 変数（`css/style.css` の `:root`）で、`css/themes.css` がテーマごとに上書きし、`js/theme.js` が切り替えとウィンドウを受け持ちます。つまみとオシロスコープも変数を読むので、一緒に変わります。自分のテーマを足すときは、`css/themes.css` に `:root[data-theme="名前"]{ ... }` を書き、`js/theme.js` の `THEMES` に名前を加えます。

### シーケンサー（画面の下、Waveform の下）

「Sequencer ▼」をタップすると開きます（最初は閉じています）。パネルの音色で鳴ります。

- **MML タブ**: MML を書いて Play / Stop。Loop をオンにすると、終わりから繰り返します。
- **MIDI file タブ**: 「Open .mid」で標準 MIDI ファイル（format 0 / 1）を読み込み、一覧から **1つのトラック**を選んで Play。
  - 一覧には、名前・チャンネル・音符数・音域が出ます。ドラム（ch10）は薄く `[drum]` と表示されます。
  - format 0 など、1つのトラックに複数チャンネルがあるときは、Channel で絞れます。
  - Loop: トラックの終わりを小節の区切りに切り上げた長さで繰り返します。
  - BPM from file: オンならファイルのテンポで鳴らし、BPM 欄にも反映します。オフなら BPM 欄の値で鳴らします。
  - Pitch bend: 既定はオフ。コントロールチェンジ（CC）、プログラムチェンジ、SysEx は読み込みません。
  - 読み込めないもの: SMPTE 時間単位、format 2、4MB を超えるファイル。
- 音は `engine.rawOn` / `rawOff` で鳴らすので、Arpeggiator がオンでも分解されません。
- ファイルはこのページの中で読むだけで、どこにも送りません。
- MML の書き方: [docs/mml.md](docs/mml.md)（英語版 [docs/mml.en.md](docs/mml.en.md)）。パネルの「?」ボタンでも、簡易版が開きます。
- 実装: `js/smf.js`（MIDI ファイルの解析。DOM なし）、`js/seq.js`（再生と画面）、`css/seq.css`。テスト: `core/tests/test_smf.mjs`。

## 構成

```
elita1/
├── index.html          メイン画面（パネル + 鍵盤 + 波形 + パラメーター一覧）
├── core/               C++ の DSP コア（Oxo Synth2 の `oxo/` と接続コード `oxo_core.cpp`）、ビルドスクリプト、検証テスト、README
├── css/
│   ├── reset.css
│   ├── style.css       Synth1 風の見た目
│   ├── compact.css     コンパクト版の配置
│   ├── params.css      パラメーター一覧の見た目
│   └── themes.css      配色テーマ
├── patches/            内蔵パッチ 32 音色（ELITA-1 用に新しく作ったもの。一覧は `bank.txt`、説明は `patches/README.md`）
├── docs/               スクリーンショット（screenshot / theme / midi / keyconfig）
├── img/                アイコン（e1.png）と波形アイコン（SVG）
└── js/
    ├── loader.js       ブラウザーが Wasm コアを動かせるか確かめ、スクリプトを順に読み込む（動かせないときはコンソールにメッセージ）
    ├── core/           C++ / Wasm コアのブラウザー側（core-engine.js、core-worklet.js、ビルド済み oxo_core.wasm）
    ├── knob.js         SVG のつまみ（ver 0.6.2 まで使っていた NexusUI の Dial の代わり）
    ├── ui.js           画面。つまみを Synth1 のパラメータ番号で登録
    ├── bpm.js          BPM 欄（`ELITA.setBpm` / `ELITA.bpm`）
    ├── keymap.js       PC キーの割り当てデータ（ELITA.keymap）
    ├── keys.js         鍵盤（画面 / PC キー）
    ├── patches.js      フォルダ指定とパッチ切り替え
    ├── scope.js        オシロスコープ
    ├── params.js       パラメーター一覧（画面右側）
    ├── history.js      画面上部の「UPDATED」をクリックしたときの更新履歴表示（history.md を読む）
    ├── mml.js          MML プレーヤー（アイコンのジングル、`ELITA.mml`）
    ├── smf.js          MIDI ファイル（.mid）の解析（`ELITA.smf`）
    ├── seq.js          シーケンサーパネル（MML / MIDI file の再生）
    ├── log.js          セッションログの記録（txt 保存）
    ├── midi.js         MIDI 入力（Web MIDI、CC ラーン、クロック同期）
    ├── theme.js        配色テーマの切り替えと色の編集
    ├── settings.js     Settings ウィンドウ（Patch Parameters の位置と、狭い画面での初期状態、値のドラッグ方向、Key config、エンジンの案内。音の設定項目はありません）
    └── keyconfig.js    キーコンフィグのウィンドウ
```

### 仕組み

画面（`ui.js`）は、すべてのつまみを Synth1 のパラメータ番号（0〜98）で管理し、`window.ELITA` として公開します。

```js
ELITA.params          // 現在値 { 番号: 値 }
ELITA.onChange        // (番号, 値) => {} つまみが動くたびに呼ばれる
ELITA.set(no, value)  // コールバックなしで値を設定（範囲内に丸められる）
ELITA.setValue(no, v) // 値を設定してエンジンにも通知（MIDI や入力欄はこれ）。状態の持ち主は ELITA.params だけ
ELITA.check()         // 表示と値の一致を確認（不一致の一覧、空なら一致）
ELITA.loadSy1(text)   // .sy1 のテキストを読み込む
```

音源は **C++ / Wasm コア**（`js/core/core-engine.js`）だけです。`ELITA.onChange` を受けて、1 つの AudioWorklet の中のコアにパラメーターとノートを送ります。ボイスの割り当て、ポルタメント、unison、アルペジエーター、MIDI の処理、エフェクトは、すべてコアの中で行います。画面と音源が分かれているので、音源だけ差し替えられます。`js/loader.js` が起動時にブラウザーを確かめ、使えないときは `console.error('[ELITA] No sound: …')` を出します。

**Settings**（Patch Parameters 下部の「settings」ボタン）: 音の設定項目はありません。「Patch Parameters position」（一覧の置き場所: Left / Right / Below。スマホやタブレットでは Left か Below が便利です。保存されます）、「Narrow screens」（幅 1000px 未満の画面で一覧を畳んだ状態から始めるか。保存されます）、「Value box focus」と「Mouse wheel on values」（数値欄の操作。保存されます）、「Value drag」（値のドラッグ操作の向き: 左右 / 上下 / オフ）、「Key config…」（PC キーの割り当て）と、サウンドエンジンの案内だけです。コアが使えない・起動できないときは、その理由（`No sound: …`）がここに出ます。

信号経路:

```
（Synth1 の信号経路。Oxo コアの内部もこの流れに沿います）
[OSC1 | OSC2 | RING | SYNC | NOISE | SUB] → Filter（+Filter Env） → Sat → Amp（+Amp Env） → ボイス合算
  → Master → EQ → Chorus → Delay → Pan → Limiter → SoftClip → 出力
LFO1 / LFO2（全ボイス共通）、Mod Envelope（ボイスごと）が、ピッチ / フィルター / アンプ / P/W / FM を変調
```

### `.sy1` の形式

1 行目がパッチ名、2 行目が `color=…`、3 行目が `ver=…`、以降が `番号,値` の行です。`ver` により項目数が違い（106 / 108 / 113 で 75 / 87 / 99 個）、足りない項目は既定値で補います。

## 既知の課題・制限

- **本物の Synth1 との比較は、これからです。** 音は Oxo Synth2 の再現に任せています。完全に同じ音にはなりません。
- **コアの検証済みの範囲:** Node での自動テスト（内蔵 32 パッチ、ランダムな `.sy1` と引数のファジング）と、Chromium（playwright）での実ページのテストです。Safari と Firefox での動作は未確認です。
- **音が出ないとき:** AudioWorklet / WebAssembly（bulk memory）に対応していないブラウザーでは、画面は動きますが音は出ません。コンソールに `[ELITA] No sound: …` が出ます。
- **ボイス数と unison:** ボイス数はパッチの poly 値（`#94`）で最大 32、unison は最大 8 本です。多数のボイス + unison + エフェクトでの CPU 負荷は、端末ごとに差があります（ベンチは未実装）。
- **MIDI:** 入力は Web MIDI に対応したブラウザーでのみ使えます（動作を確認したのは Chromium だけです）。MIDI 出力とプログラムチェンジには未対応です。
- **画面:** パソコンの画面を想定したレイアウトで、スマートフォンの縦画面には最適化していません。タッチでの演奏は、画面の鍵盤でできます。
- **`.sy1` の書き出し:** 書き出したファイルを、本物の Synth1 で読み込む確認は、まだできていません。
- パラメーターの値の意味は、Oxo Synth2 の実装に従います（[core/README.md](core/README.md)）。

## 今後の候補

- Safari / Firefox での動作確認と、本物の Synth1 の録音との比較
- MIDI のプログラムチェンジでパッチ切り替え、MIDI 出力
- 直前のフォルダの記憶
- スペクトラム表示

## 更新履歴

[history.md](history.md)（英語版: [history.en.md](history.en.md)）を参照してください。画面上部の「UPDATED」をクリックすると、最新の更新内容を画面上で見られます（`file://` で直接開くと読み込めないため、簡易サーバー経由で開いてください）。

## 謝辞

ELITA-1 は、Daichi（Ichiro Toda）氏のソフトシンセ **Synth1** を手本にしています。音と設計に敬意を表します。Synth1 の公式ページ: [Daichi's Lab – Synth1](https://daichilab.sakura.ne.jp/softsynth/index.html)。同じ謝辞と公式ページへのリンクを、画面の下（フッター）にも表示しています。

## 使用ライブラリ

- **音のエンジン: [Oxo Synth2](https://github.com/chab/oxo_synth2)（MIT License、© 2026 Francois Chabloz）。** `EngineCore/` を `core/oxo/` に同梱し（変更は `std::mutex` を外した 2 か所だけ）、`core/oxo_core.cpp` で AudioWorklet につなぎます。Wasm は libc++ を含めて zig でビルドします
- NexusUI 2.1.6（MIT License）: ver 0.6.4 からコードは同梱していません。`js/knob.js` が NexusUI の Dial の描画を参考にしているため、許諾文だけ THIRD_PARTY_NOTICES.md に残しています
- [destyle.css](https://github.com/nicolas-cusan/destyle.css) 2.0.2（MIT License）

各ライブラリの著作権表示とライセンス全文は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) にあります。

## ライセンスと注意

- **ELITA-1 のコードとドキュメントは MIT License です**（[LICENSE](LICENSE)）。同梱している第三者のコードは、それぞれのライセンスに従います（[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)、`core/oxo/LICENSE-OxoSynth2`、`core/NOTICE-OxoSynth2.md`、`core/licenses-wasm/`）。再配布するときは、これらのファイルを残してください。
- **Synth1 のパッチ（`.sy1`）は、それぞれの作者に権利があります。** 許可なくリポジトリに含めて再配布しないでください。本リポジトリのパッチは、ELITA-1 のために新しく作った内蔵 32 音色（`patches/`）と、テスト用の 2 本（`core/tests/patches/`）だけです。Synth1 のバンクや第三者のパッチは含んでいません。
- **Oxo Synth2 の名称とアイコンは MIT License の対象外です**（Oxo 側の README による）。ELITA-1 はこれらを使いません。コードの取り込みは MIT の条件（著作権表示と許諾文を残す）で行っており、Oxo Music とは関係ありません。
- **クリーンルームの原則:** Synth1 は、音声出力と公開されているインターフェース（`.sy1` の形式など）だけで調べます。実機のバイナリを逆アセンブルしたり、画面の画像を複製したりしません。Oxo もこの原則で作られているとしています。
- 「Synth1」は、作者（Ichiro Toda 氏）の製品名です。本プロジェクトは非公式であり、作者・配布元とは関係ありません。
- `img/e1.png` は本プロジェクト用のアイコンです。MIT License の対象外で、再利用する場合は作者の意向に従ってください。`img/e1.png` と `img/triangle.svg` には、Claude（Anthropic）が作成に関わったことを示す情報（C2PA）が埋め込まれています。
