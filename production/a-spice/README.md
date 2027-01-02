# Automotive SPICEシリーズの手引き

[Automotive SPICEシリーズ](https://mizuno0522.github.io/e-Learning/a-spice/)を直す手順です。準備と公開の流れは [CONTRIBUTING.md](../../CONTRIBUTING.md) にあります。コマンドは、リポジトリのいちばん上のフォルダーで実行します。

公開フォルダーの `a-spice/` を、そのまま直します。作り直しはありません。ここには、声を作る道具だけがあります。

| 公開フォルダー | 中身 |
|---|---|
| `a-spice/index.html` | シリーズの入口 |
| `a-spice/manga/` | 用語マンガ 18 話（音声付き） |
| `a-spice/course/` | 基礎編、応用編、実践編、用語集 |

規格の本文は書き写しません。要点を自分の言葉で説明し、正式な定義は VDA QMC の原文で確かめます。

## 用語マンガを直す

**同じ文が、いくつかの場所にあります。全部直します。**

| 場所 | 使う所 |
|---|---|
| `a-spice/manga/index.html` | 用語マンガのページ |
| `a-spice/course/manga.js` | 教材の中で読むマンガ |
| `production/a-spice/manga/voice_lines.csv` | セリフの声。`text` が画面の文、`tts_text` が読み |
| `production/a-spice/manga-points/lines.py` | 「ここがポイント」の声。`画面の文 \| 読み` の形。読みが同じなら、画面の文だけ |

直す文を検索すると、漏れを防げます。

```bash
grep -rln "この順番で作業しろ" a-spice production/a-spice
```

声は、ファイル名で画面とつながっています。`voices/ep3_02.mp3` は第 3 話の 2 番目の吹き出し、`ep3_point.mp3` は第 3 話の「ここがポイント」です。吹き出しの数や順番を変えると、声がずれます。

文の意味が変わる直しは、声も作り直します。1 行だけ声なしにする仕組みはありません。声を作れないときは、プルリクエストに「声の作り直しが要る」と書き、作れる人に頼んでから公開します。

### セリフの声を作る

準備は [CONTRIBUTING.md の 6](../../CONTRIBUTING.md#6-声を作る準備) です。ほかの合成が動いていないことを確かめてから実行します。

1. 道具と台本を、Irodori-TTS のフォルダーに写します。

   ```bash
   cp -R production/a-spice/manga/ production/Irodori-TTS/
   ```

2. 直した行だけ、名前を付けて作ります。

   ```bash
   cd production/Irodori-TTS && uv run --no-sync python generate_voices.py ep3_02
   ```

3. `production/Irodori-TTS/voices/ep3_02.mp3` を聞き、よければ `a-spice/manga/voices/` に上書きします。

同じ行をもう一度作ると、少し違う声になります。うまく読まないときは、何度か試すか、`tts_text` をかなにします。

### 「ここがポイント」の声を作る

1 話分をまとめて作ります。第 12 話の例です。

1. 画面の文と台本が同じかを調べ、`script.json` を作ります。違うと、止まります。

   ```bash
   python3 production/a-spice/manga-points/make_voice.py extract a-spice/manga/index.html
   ```

2. 声を作ります。前に作ったものが `production/a-spice/manga-points/out/` にあれば、先に消します。

   ```bash
   uv run --project production/Irodori-TTS --no-sync python production/a-spice/manga-points/make_voice.py build 12
   ```

3. mp3 にします。

   ```bash
   python3 production/a-spice/manga-points/make_voice.py mp3 12
   ```

4. `production/a-spice/manga-points/mp3/ep12_point.mp3` を聞き、よければ `a-spice/manga/voices/` に上書きします。

Apple シリコンの Mac なら、`make_voice.py asr` で、作った声を文字に起こして台本と比べられます。

## 教材（course）を直す

| ファイル | 中身 |
|---|---|
| `index.html` | 各章の本文とワーク |
| `base.js` | 基礎編のプロセスの一覧など |
| `how.js` | 応用編のデータ |
| `manga.js` | 用語マンガ 18 話。`MANGA_AT` で、どの章に出すかを決める |
| `gloss.js` | 用語集 |
| `yomi.js` | 声で読むときの読み方。上から順に置きかえる |
| `app.js` | 画面の切り替え、読み上げ、記入の保存 |
| `voice.js`、`voice/` | 録音した声の一覧と音声 |
| `daihon.json` | 声にする文の一覧 |

**声は、文の中身から作った id で画面とつながっています。** 文や `yomi.js` を直すと id が変わり、前の録音は使われません。その文は、読む人の端末の声（ブラウザの読み上げ）に自動で変わります。声が食い違うことはないので、文だけを直して公開できます。

録音は制作中です。`course/` の道具（`make_voice.py`、`run_aspice.py`）は、作者の Mac の置き場所を前提にしていて、このままでは動きません。`daihon.json` を書き出す道具は、まだ入っていません。画面に出ている文の id は、ブラウザのコンソールで `sayScript()` を実行すると見られます。

## このフォルダーの中身

| 場所 | 中身 |
|---|---|
| `manga/` | セリフの台本 `voice_lines.csv`、合成の道具、参照音声 `refs/` |
| `manga-points/` | 「ここがポイント」の台本と道具。合成の本体は [`../iso26262-gsn/tts.py`](../iso26262-gsn/tts.py) を使う。`queue.sh` は作者の Mac 用 |
| `course/` | 教材の声の道具（制作中） |
