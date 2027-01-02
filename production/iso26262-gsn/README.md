# 機能安全と GSN & D-Case の教材の手引き

[機能安全](https://mizuno0522.github.io/e-Learning/iso26262/) 2 編と、[GSN & D-Case](https://mizuno0522.github.io/e-Learning/gsn/) 4 編を直す手順です。準備と公開の流れは [CONTRIBUTING.md](../../CONTRIBUTING.md) にあります。コマンドは、リポジトリのいちばん上のフォルダーで実行します。

**公開フォルダーの `iso26262/` と `gsn/` は、画像のほかは道具が作ります。直接直さないでください。**

## 6 つの編

| 記号 | 編 | 公開フォルダー | 元の HTML | 台本の元 |
|---|---|---|---|---|
| `fsb` | 機能安全 基礎編 | `iso26262/` | `src/original.html` | `dialogue.py` |
| `fsa` | 機能安全 応用編 | `iso26262/advanced/` | `src/original.html` | `lessons.py` |
| `gsnb` | GSN 基礎編 | `gsn/basic/` | `src/gsn_basic.html` | `lessons.py` |
| `gsna` | GSN 応用編 | `gsn/advanced/` | `src/gsn_adv.html` | `lessons.py` |
| `fusa` | GSN 機能安全編 | `gsn/fusa/` | `src/original.html` | `lessons.py` |
| `sotif` | GSN SOTIF編 | `gsn/sotif/` | `src/original.html` | `lessons.py` |

- **`original.html` は 4 編で共通です。** 直したら、`fsb`、`fsa`、`fusa`、`sotif` を全部作り直します。
- 絵、見た目、用語の説明などは、3 つの HTML に同じものが入っています。共通の所を直すときは、3 つとも直し、6 編を作り直します。

## 直すファイル

| 直すもの | ファイル |
|---|---|
| マンガのセリフ、ナレーション、まとめノート、演習、用語集、確認テスト、見た目 | `src/` の HTML |
| 声で読む、章の題名、図の説明、まとめ（画面の字幕にも出る） | `fsb` は `dialogue.py`、ほかは `lessons.py` |
| 読み | `fsb` は `dialogue.py`、ほかは `lessons.py` の `FIX` と `yomi.py` の `TERM` |
| 再生ボタン、進み具合 | `web_player.js`、`web_player.css` |
| 題名、説明、公開フォルダー | `editions.py` |
| 公開フォルダーの README、利用条件 | `pages/`（機能安全は `README_2.md`、GSN は `gsn/README.md`） |
| 一覧に出す説明 | `to_pages.py` |
| 画像 `og.png` | 公開フォルダーの `og.png` を直接入れ替える |

## 文章を直す

1. 画面の文を検索して、`src/` の HTML を直します。

   ```bash
   grep -n "ちゃんと試験すれば" production/iso26262-gsn/src/*.html
   ```

   **3 つの HTML には、6 編すべての文が入っています。** ページに使うのは、上の表の「元の HTML」だけです。食い違いを残さないように、同じ文は 3 つとも直します。

2. **基礎編（`fsb`）のセリフを直したときは、`dialogue.py` の読みも直します。** 読みを手で書いているので、自動では変わりません。ほかの編は、読みが自動で作られます。
3. 編の記号を付けて、作り直します。

   ```bash
   python3 production/remake.py fsb
   ```

   「読み残し」と出たら、読み方の決まっていない英字や数字があります。[読みを直す](#読みを直す)へ進みます。

4. 画面を見て、公開します。トップページと README の案内も、いっしょに書き出されます。

## 声

音声をまだ公開していない編は、題名に「音声は準備中」と付き、文章だけで動きます。声のことは気にせず直せます。

音声を公開している編で、声のある文を直すと、3 で「文が変わり、声がない行」と出て止まります。この時点では、公開フォルダーは変わっていません。どちらかを選びます。

**声を作る**（準備は [CONTRIBUTING.md の 6](../../CONTRIBUTING.md#6-声を作る準備)）

```bash
uv run --project production/Irodori-TTS --no-sync python production/remake.py fsb --voice
```

変えた行だけを作り、ページも作り直します。できた声は、公開フォルダーの `audio/<キー>.mp3` です。**必ず聞きます。** 音声が準備中の編で実行すると、全部の行（55〜92 行）を作るので、何時間もかかります。途中で止めても、同じコマンドで続きから進みます。

**その行を声なしにする**

```bash
python3 production/remake.py fsb --mute
```

画面には新しい文が出て、その行は再生されません。次に作り直すときも `--mute` を付けます。

## 読みを直す

| 編 | 直し方 |
|---|---|
| `fsb` | `dialogue.py` の、そのキーの 3 番目（読み）を直す |
| ほかの 5 編、1 か所だけ | `lessons.py` の `FIX` に、編ごとに `"キー": "読み"` を足す |
| ほかの 5 編、同じ言葉を全部 | `yomi.py` の `TERM` に `("書き方", "よみ")` を足す。上から順に置きかえるので、長い言葉を先に書く |

直したら、キーを付けて作り直します。

```bash
uv run --project production/Irodori-TTS --no-sync python production/remake.py fsb --voice prologue_p1_b0
```

キーは、公開ページでそのセリフを再生し、開発者ツールの「ネットワーク」に出る `.mp3` の名前で分かります。

| キーの終わり | 読むもの |
|---|---|
| `_t` | 章の題名 |
| `_p1_n` | 2 番目のコマのナレーション（0 から数える） |
| `_p1_b0` | 2 番目のコマの、最初の吹き出し |
| `_p1_c` | 2 番目のコマの図の説明 |
| `_l0` | まとめの 1 つ目 |

話す人は、`n` ナレーション、`ha` ハルト、`mi` ミナミ、`ku` クロダ部長、`ke` ケン、`li` リン。

## コマや章を足す

`src/` の HTML の章データ（`FSB_CHAPTERS`、`FSA_CHAPTERS`、`CHAPTERS`、`ADV_CHAPTERS`、`FUSA_CHAPTERS`、`SOTIF_CHAPTERS`）に足します。`fsb` は `dialogue.py` に同じキーの行を、ほかの編で章を足すときは `lessons.py` に章の id を足します。抜けていると、作り直しが止まって知らせます。

コマを途中に足すと、その章の後ろのキーがずれ、声は作り直しになります。

## ファイル

| ファイル | 中身 |
|---|---|
| `../remake.py` | ページの作り直し。ふだん使うのはこれだけ |
| `extract.js`、`src/extract_all.js`、`src/*.json` | HTML から取り出した章データ。JSON は道具が作る |
| `script.json`、`t/<編>/script.json` | 台本。**道具が作るので、直接直さない** |
| `build_web.py`、`to_pages.py` | ページを作る、公開フォルダーに書き出す。`remake.py` が呼ぶ |
| `tts.py`、`readings.py`、`voices/` | 声の合成、読みの変換、参照音声 |
| `queue.sh`、`queue_ed.sh`、`redo.sh`、`run_all.sh` | 作者の Mac で、全部の行をまとめて合成したり、直した行だけを作り直したりするときの道具。置き場所が決まっているので、ここでは動かない |
| `autopick.py`、`make_og.py`、`src/dump.py` | 参照音声を選んだとき、画像を作ったとき、章データを読むときの道具 |

`web/` は作業用で、Git には入りません。消しても作り直せます。
