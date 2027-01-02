# 教材の制作に使ったもの

**教材を直す人は、先に [CONTRIBUTING.md](../CONTRIBUTING.md) を読んでください。** 教材ごとの手引きは、[ミニカーバトル](minicarbattle/README.md)、[低圧電気](low-voltage/README.md)、[機能安全と GSN](iso26262-gsn/README.md)、[Automotive SPICE](a-spice/README.md)、[シミュレーションQC道場](qc-tools/README.md)、[クルマ開発のTRIZ](triz/README.md) にあります。

公開している教材を作るための、スクリプト、台本、読みの表、もとの HTML、参照音声です。教材を見るだけなら要りません。

| フォルダー | 作るもの | 作者の Mac での場所 |
|---|---|---|
| `minicarbattle/` | `minicarbattle/`（確認ページ、声、図の数字、Colab ノート、サムネイル、`mini.zip`） | なし（このリポジトリを直接直す） |
| `low-voltage/` | `low-voltage/`（台本、声、音声付きページ、スライド） | `~/jambe/denki-voice` |
| `iso26262-gsn/` | `iso26262/` と `gsn/` の 6 編 | `~/jambe/kinouanzen-voice` |
| `a-spice/manga/` | `a-spice/manga/voices/` のセリフの声 | `~/jambe/Irodori-TTS`（自作のファイルだけ） |
| `a-spice/manga-points/` | 用語マンガの「ここがポイント」の声 | `~/jambe/aspice-voice` |
| `a-spice/course/` | `a-spice/course/` の声（制作中） | `~/minicarbattle/aspice-voice` |
| `qc-tools/` | `qc-tools/` の声と画像 | `~/jambe/qc-voice` |
| `triz/` | `triz/` の声と画像 | `~/jambe/triz-voice` |
| `mbse/` | `mbse/og.png`（一覧と共有用の画像） | なし |
| `shared-voice/` | ミニカーバトルと `a-spice/course/` の声で使う、合成の共通部品と読みの辞書 | `~/jambe/blueprint-voice`（抜き出した版） |

`remake.py` は、低圧電気、機能安全、GSN のページを作り直す道具です。`asr_check.py` と `asr_worker.py` は、作った声を文字に起こして台本と比べる道具です（Apple シリコンの Mac だけ）。

`mbse/` の教材は、公開フォルダーの中のファイルがそのまま元のファイルです。画像 `og.png` だけは `production/mbse/make_og.js` で作ります。台本の書き出し方は [mbse/README.md](../mbse/README.md) にあります。

## 使うとき

- このリポジトリの中身を正とします。作者の Mac で直したときも、ここに戻します。
- 手引きに書いた道具は、保存したリポジトリの中で動きます。`queue*.sh`、`run_all.sh`、`a-spice/course/` の道具は、作者の Mac での置き場所（上の表）を前提にしています。
- 声の合成には [Irodori-TTS](https://github.com/Aratako/Irodori-TTS) と ffmpeg が要ります。Irodori-TTS 本体は入れていません。入れ方は [CONTRIBUTING.md の 6](../CONTRIBUTING.md#6-声を作る準備) にあります。
- `minicarbattle/` の元のファイルは、公開している [minicarbattle/](../minicarbattle/) そのものです。`minicarbattle/old/` は前の作り方のファイルで、もう使いません。
- `a-spice/course/` の参照音声 `refs/k.wav` は、`minicarbattle/tools/refs/k.wav` と同じものです。
- 参照音声（`.wav`）は、文章の説明から作った架空の声です。実在の人の声ではありません。

## まだ入っていないもの

- **低圧電気のスライド**（PPTX、約 40 MB）と、原本と照らし合わせたレビューの記録
- **元のファイルの場所が分からないもの**：`a-spice/course/daihon.json` を書き出すスクリプト、用語マンガのページの元、`low-voltage`・`a-spice` の `og.png` の元

## 入れていないもの

- 会場の映像（`sim.mp4`）。会場のデータは研究と評価の目的に限られるため、公開しません。
- 作り直せるもの：1 行ごとの WAV、声の候補、キャッシュ、ログ

## 元のファイルから変えた所

`iso26262-gsn/src/*.html` の、編どうしのリンク先を、非公開の下書きから公開ページに変えました。ほかは元のままです。`low-voltage/` の `to_pages.py` は、トップページと README を変えない形に直しました。

次の 3 つは、別の仕事の言葉や処理を除いた版です。元のファイルは作者の Mac にあります。

- `shared-voice/readings.py`、`iso26262-gsn/readings.py`：教材の台本で使う語だけを残しました。今の台本の読みは、元の辞書と同じです。台本を足すときは、読みの追加が要ることがあります。
- `shared-voice/tts.py`：2 つの `make_voice.py` が使う関数だけを抜き出しました。関数の中身は元のままです。

## 利用条件

スクリプトは [MIT ライセンス](../LICENSE)。台本、絵、音声は、その教材の `LICENSE-CONTENT.md` と同じ条件です。
