# Strudel → ELITA-1 ブリッジ (別タブ接続・拡張機能なし)

Android の Chrome には仮想 MIDI ポートも拡張機能もありません。
そこで、Strudel のタブから ELITA-1 のタブへ、`window.postMessage` で MIDI を直接渡します。

```
Strudel (strudel.cc)                                   ELITA-1 (あなたの GitHub Pages)
  .midi('Tab Bridge')  ──prebake の差し替え──▶  postMessage  ──js/bridge.js──▶  ELITA.midi.send()
```

- Strudel 側: prebake に貼る `strudel-prebake.js` が、仮想の出力ポート「Tab Bridge」を作る。
- ELITA-1 側: 追加ファイル `js/bridge.js` が受け取り、本物の MIDI ポートと同じ経路で鳴らす。
- 追加・変更するのは **ELITA-1 に1ファイル追加 + 1行変更** と、**Strudel の prebake に貼るコード** だけ。

## 1. ELITA-1 を自分の GitHub に用意する

1. https://github.com/JohnnyRehab/elita1 を開き、右上の **Fork** を押す (MIT ライセンスなので自由にコピーできます。ライセンス表記はそのまま残ります)。
2. 自分のリポジトリで **Add file → Create new file**。ファイル名に `js/bridge.js` と入力し、同梱の `js/bridge.js` の中身を貼り付けて **Commit**。
3. `js/loader.js` を開き、鉛筆アイコン (Edit) を押して、次の1か所を書き換えて **Commit**。

   変更前: `'log.js', 'midi.js', 'theme.js'`
   変更後: `'log.js', 'midi.js', 'bridge.js', 'theme.js'`

4. **Settings → Pages**。Source を *Deploy from a branch*、Branch を `main` / `(root)` にして **Save**。
5. 数分待つと `https://<自分のユーザー名>.github.io/<リポジトリ名>/` で開けます。ELITA-1 の画面が出れば成功です。
   画面右下に `STRUDEL BRIDGE ○ waiting for Strudel` と出ていれば、追加分も読み込まれています。

## 2. Strudel の prebake に貼る

1. `strudel-prebake.js` の中身を、Strudel の prebake の **いちばん上** に貼る。
2. 先頭近くの `ELITA_URL` を、手順1の自分の URL (末尾の `/` まで) に書き換える。
3. 以前の prebake にある `await midin('IAC Driver Bus 1')` のような行は、Android では機器が無くてエラーになるので消す (または後ろに回す)。

## 3. 使う

```js
$: note("c3 e3 g3 b3").s("sawtooth").midi('Tab Bridge')
```

順番が大事です (Android の Chrome は裏に回ったタブのタイマーを遅くするため)。

1. Strudel で上のコードを実行する。→ ELITA-1 が新しいタブで開く。
2. **ELITA-1 のタブを1回タップする** (音を出すためにブラウザが要求する操作)。右下の表示から `tap this page once` が消えます。
3. **Strudel のタブに戻る。** Strudel を手前に、ELITA-1 を裏に置くのが安定します (ELITA-1 は鳴っている間は遅くなりません)。
4. 2つのウィンドウを同時に出せる端末なら、分割画面にすると両方が手前になり、さらに安定します。

ELITA-1 側の設定は、MIDI ボタンを開く必要はありません。チャンネルは OMNI (全チャンネル) のままで鳴ります。
CC は ELITA-1 の CC マップ (CC74 = フィルター、CC1 = LFO など) がそのまま効きます。

## 4. 鳴らないとき

| 症状 | 確認すること |
|---|---|
| ELITA-1 のタブが開かない | ポップアップがブロックされています。サイトの設定でポップアップを許可し、もう一度実行する。 |
| 開くが鳴らない | ELITA-1 の右下が `tap this page once` のままなら、そのタブを1回タップする。 |
| 右下が `waiting for Strudel` のまま | Strudel の URL が `https://strudel.cc` か確認 (それ以外のドメインは受け付けません)。`ELITA_URL` の綴りも確認。 |
| タブを閉じてしまった | Strudel のコンソールに `ELITA-1 tab was closed` と出ます。Strudel をタップしてから `__tabBridge.open()` を実行するか、ページを再読み込みする。 |
| 拍がずれる / ぶつぶつ切れる | Strudel が裏に回っています。Strudel のタブを手前にする。 |
| `midi('Tab Bridge')` でエラー | prebake の貼り付けが、MIDI を使う行より上にあるか確認。 |

## 5. 安全面

- ELITA-1 は `https://strudel.cc` から届いたメッセージだけを見ます (`js/bridge.js` の `ALLOWED`)。
- 通すのは次の短い MIDI だけです。ノートのオン/オフ、CC、ピッチベンド、クロックと開始/継続/停止。SysEx、プログラムチェンジ、形式が崩れたものは捨てます。
- ネットワーク通信、データの保存、外部コードの読み込みはありません。
- Strudel 側のコードも、通信先は自分が開いた ELITA-1 のタブだけです。

## 6. 動作確認の範囲

自動テスト (ヘッドレス Chromium、実物の ELITA-1 と実物の `@strudel/midi`、別オリジン) で確認したこと:
ノート/ベロシティ/ノートオフの到着と時刻 (間隔の誤差は数ミリ秒)、CC、チャンネル、クロック/開始、名前なしの `.midi()`、
不正・禁止メッセージ 23 種の拒否、許可外オリジンの拒否、タブの再読み込み時の All Notes Off、本物の MIDI 機器との併用。

**未確認 (実機で試す必要があります):** Android の Chrome でのポップアップ許可の挙動、裏タブのタイマー制限による拍のずれ、分割画面での動作、
本物の strudel.cc 画面 (このテストでは同じライブラリを使った代用ページです)。

## 7. 補足

- Strudel は起動時に `window.open` / `close` / `focus` を自分の関数で上書きします (実測)。そのため `strudel-prebake.js` は `window.open` を使わず、リンクのクリックで ELITA-1 を開いています。
- 複数のバス (`PORT` を 4 つ使う曲) をすべて `'Tab Bridge'` に向けると、1台の ELITA-1 が全チャンネルを1つの音色で鳴らします。まず1パートで試すのがおすすめです。
