# 低圧電気の教材の手引き

[マンガで学ぶ低圧電気取扱業務特別教育](https://mizuno0522.github.io/e-Learning/low-voltage/)を直す手順です。準備と公開の流れは [CONTRIBUTING.md](../../CONTRIBUTING.md) にあります。コマンドは、リポジトリのいちばん上のフォルダーで実行します。

**公開フォルダーの `low-voltage/index.html` と `low-voltage/audio/` は、道具が作ります。直接直さないでください。**

## どこを直すか

| 直すもの | ファイル |
|---|---|
| 本文、マンガ、確認クイズ、修了テスト、見た目 | `websrc/original.html` |
| 声にする文と読み | `script.json` |
| 再生ボタン、字幕の動き | `websrc/player.js`、`websrc/player.css` |
| ページの題名、説明、音声のお知らせ | `build_web.py` |
| 説明文、利用条件、画像 | 公開フォルダーの `low-voltage/README.md`、`LICENSE-CONTENT.md`、`og.png`、`icon.svg`（これは直接直す） |

## 文章を直す

1. `websrc/original.html` の文を直します。
2. セリフ、ナレーション、各章のポイント、確認クイズは声で読みます。同じ文が `script.json` にもあるので、`text`（画面の文）と `tts`（読み）も直します。

   ```json
   {"who": "s", "text": "雷堂だ。まずは分電盤まわりの仕事を…", "tts": "らいどうだ。まずはぶんでんばんまわりの仕事を…"}
   ```

   `who` は話す人です。`n` ナレーション、`k` ひかり、`s` 雷堂。

3. ページを作り直します。

   ```bash
   python3 production/remake.py low-voltage
   ```

4. 画面を見て、公開します。

2 つのファイルの文が違うと、作り直しは止まり、違う所を表示します。声のない文（くわしい説明、図の中の文字、修了テストの問題）は、1 と 3 だけです。

## 声のある文を直したとき

3 で「文が変わり、声がない行」と出て止まります。この時点では、公開フォルダーは変わっていません。どちらかを選びます。

**声を作る**（準備は [CONTRIBUTING.md の 6](../../CONTRIBUTING.md#6-声を作る準備)）

```bash
uv run --project production/Irodori-TTS --no-sync python production/remake.py low-voltage --voice
```

変えた行だけを作り、ページも作り直します。できた声は `low-voltage/audio/<キー>.mp3` です。**必ず聞きます。**

**その行を声なしにする**

```bash
python3 production/remake.py low-voltage --mute
```

画面には新しい文が出て、その行は再生されません。確認クイズは、1 行だけ変えても、その問題の声が全部なくなります。次に作り直すときも `--mute` を付けます。

## 読み間違いを直す

画面の文はそのままで、`script.json` の `tts` だけを直し、キーを付けて作り直します。

```bash
uv run --project production/Irodori-TTS --no-sync python production/remake.py low-voltage --voice intro_p0_b1
```

キーは、公開ページでそのセリフを再生し、開発者ツールの「ネットワーク」に出る `.mp3` の名前で分かります。かなで書く、読点を足す、で直ることが多いです。

## コマや問題を足す

`websrc/original.html` と `script.json` は、**順番で対応しています**。コマ 1 つ、問題 1 つが、`script.json` の 1 枚（確認クイズは、問題と解説の 2 枚）です。同じ位置に足し、`n` を 1 から順に振り直します。対応の決まりは `websrc/match.py` にあります。ずれると、作り直しが止まります。

足した所より後ろのコマはキーがずれるので、その章の声は作り直しになることがあります。

## ファイル

| ファイル | 中身 |
|---|---|
| `../remake.py` | ページの作り直し。ふだん使うのはこれだけ |
| `websrc/extract.js`、`ch.json` | 元の HTML から取り出した章と問題。`ch.json` は道具が作る |
| `websrc/match.py` | ページの文と台本が同じかを調べる |
| `build_web.py`、`to_pages.py` | ページを作る、公開フォルダーに書き出す。`remake.py` が呼ぶ |
| `tts.py`、`readings.py`、`voices/` | 声の合成、読みの変換、参照音声 |
| `narration.py`、`embed.py`、`run_all.sh` | もとのスライド（PPTX）から台本と声を作ったときの道具。PPTX はリポジトリにないので、`tts.py extract` と `embed.py` は動かない |

`web/` は作業用で、Git には入りません。消しても作り直せます。
