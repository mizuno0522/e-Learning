# 教材を直す人のための手引き

はじめてこのリポジトリを見る人が、教材を直して公開するための入口です。プログラムに詳しくなくても、文章の直しなら、この手順のとおりに進められます。

- 公開ページ：https://mizuno0522.github.io/e-Learning/
- `main` に入ったものが、数分後にそのまま公開されます。専用のサーバーやデータベースはありません。

## 1. どこを直すか

教材ごとに作り方が違います。**先に、直す教材の行を見てください。**

| 教材 | 直すファイル | 作り直し | 詳しい手順 |
|---|---|---|---|
| ミニカーバトル | `minicarbattle/` | なし | [production/minicarbattle](production/minicarbattle/README.md) |
| 低圧電気 | `production/low-voltage/` | **要る** | [production/low-voltage](production/low-voltage/README.md) |
| 機能安全（基礎編、応用編） | `production/iso26262-gsn/` | **要る** | [production/iso26262-gsn](production/iso26262-gsn/README.md) |
| GSN & D-Case（4 編） | `production/iso26262-gsn/` | **要る** | 同じ |
| ASPICE 用語マンガ | `a-spice/manga/` と `a-spice/course/manga.js` | なし | [production/a-spice](production/a-spice/README.md) |
| ASPICE 教材（基礎、応用、実践） | `a-spice/course/` | なし | 同じ |
| システムズ・エンジニアリング | `mbse/` | 台本だけ | [mbse](mbse/README.md) |
| シミュレーションQC道場 | `qc-tools/` | 声だけ | [production/qc-tools](production/qc-tools/README.md) |
| クルマ開発のTRIZ | `triz/` | 声だけ | [production/triz](production/triz/README.md) |
| 教材の一覧 | `index.html` と `README.md` の両方 | なし | この手引きの [5](#5-教材を足す) |

**「作り直し：要る」の教材は、公開フォルダー（`low-voltage/`、`iso26262/`、`gsn/`）の `index.html` を直接直さないでください。** 道具が作るファイルなので、次の作り直しで直しが消えます。

`production/` は、教材を作るための道具、台本、元データの置き場です。中身の一覧は [production/README.md](production/README.md) にあります。

## 2. はじめての準備

要るのは Git、Python 3、ブラウザです。作り直しが要る教材は、Mac と `ffmpeg`（`brew install ffmpeg`）も要ります。

```bash
git clone https://github.com/mizuno0522/e-Learning.git
```

```bash
cd e-Learning
```

```bash
python3 -m http.server 8000
```

http://localhost:8000/ を開くと、公開ページと同じものが見られます。このウィンドウは開いたままにし、次からの操作は、別のウィンドウで `e-Learning` フォルダーに移って行います。

## 3. 直して公開する

1. 最新の `main` から、作業用のブランチを作ります。名前は自由です。

   ```bash
   git switch main
   ```

   ```bash
   git pull
   ```

   ```bash
   git switch -c fix/low-voltage-text
   ```

2. 教材の手順書に沿って直します。
3. http://localhost:8000/ で確かめます（[4](#4-公開の前に確かめること)）。
4. 変わったファイルを見ます。**触ったつもりのないファイルがあれば、送る前に理由を調べます。**

   ```bash
   git status
   ```

5. 送ります。

   ```bash
   git add -A
   ```

   ```bash
   git commit -m "低圧電気: 第1章の説明を直す"
   ```

   ```bash
   git push -u origin fix/low-voltage-text
   ```

6. GitHub でプルリクエストを作り、変更を見直してから取り込みます。リポジトリに書きこめない人は、フォークから送ります。
7. 数分後に公開ページを開き、直した所を確かめます。古いままなら、再読みこみします。

**元に戻すとき**は、GitHub の取り込み済みプルリクエストで「Revert」を押し、できたプルリクエストを取り込みます。

## 4. 公開の前に確かめること

- [ ] 直した画面を、パソコンの幅とスマホの幅（375 px くらい）で見た。横にはみ出していない
- [ ] ブラウザの開発者ツールのコンソールに、赤いエラーがない
- [ ] 声のある文を直したら、声も直した。**作った声は、必ず耳で聞いた**
- [ ] 題名や説明を直したら、`index.html`（一覧）と `README.md` も見た
- [ ] 規格や法令の説明は、原文で確かめた。規格の本文は書き写していない
- [ ] 鍵、個人情報、勤め先の情報、再配布できない素材が入っていない。**公開リポジトリなので、一度送ると消しきれません**
- [ ] 道具や台本を変えたら、同じプルリクエストに入れた

## 5. 教材を足す

1. 教材のフォルダーを作り、`index.html`、`README.md`、`LICENSE-CONTENT.md`（文章、絵、音声の利用条件）、`og.png`（一覧と SNS で使う画像）、`icon.svg` を置きます。ほかの教材を写して直すのが早道です。
2. 一覧に足します。場所は **`index.html` と `README.md` の 2 か所** です。シリーズものは、1 つにまとめて載せます。
3. 道具、台本、元データを `production/<教材>/` に入れ、手順を書いた `README.md` を付けます。
4. [production/README.md](production/README.md) の表と、この手引きの [1](#1-どこを直すか) の表に足します。

公開ずみのフォルダー名は変えないでください。リンクが切れます。どうしても変えるときは、前の場所から新しい場所へ移す処理を残します。

## 6. 声を作る準備

声を直さないなら、ここは要りません。

声は [Irodori-TTS](https://github.com/Aratako/Irodori-TTS) で、自分の Mac の中で作ります。作者は、メモリ 8 GB の Apple シリコンの Mac で作っています。ほかの環境では試していません。空き容量は 10 GB ほど見ておきます。

```bash
brew install uv ffmpeg
```

```bash
git clone https://github.com/Aratako/Irodori-TTS.git production/Irodori-TTS
```

```bash
git -C production/Irodori-TTS checkout 89f9d8f
```

```bash
cd production/Irodori-TTS && uv sync --extra cpu
```

- `89f9d8f` は、作者が使っている版です。新しい版では、道具が動かないことがあります。
- 置き場所は `production/Irodori-TTS` にします。道具がここを見ます。Git には入りません。ミニカーバトルだけは、場所を `IRODORI_TTS` で教えます。
- 最初に声を作るとき、モデル（数 GB）が自動で保存されます。モデルの利用条件は、配布元のページで確かめてください。
- **合成は 1 度に 1 つだけ動かします。** 1 つで 6 GB ほどのメモリを使います。1 行に 1 分から数分、混み合うと 20 分以上かかることもあります。
- 参照音声（声の見本）は、文章の説明から作った架空の声です。**実在の人の声をまねて作らないでください。**

### 聞き取り検査

作った声を文字に起こし、台本と比べる道具です（Apple シリコンの Mac だけ）。使い方は、[ミニカーバトル](production/minicarbattle/README.md#5-声を直す)と [Automotive SPICE](production/a-spice/README.md#ここがポイントの声を作る) の手引きにあります。耳で聞く代わりにはなりません。「NG」でも、数字や略語の書き方が違うだけのことがよくあります。

## 7. 困ったとき

| 症状 | 見る所 |
|---|---|
| 直したのに、公開ページが変わらない | 取り込みから数分待ち、再読みこみする。GitHub の Actions で、Pages の処理が終わったかを見る |
| 直した所が、いつの間にか元に戻った | 道具が作るファイルを直接直した。[1](#1-どこを直すか) の「直すファイル」を直す |
| `index.html` を 2 回押しで開くと、動きがおかしい | `python3 -m http.server 8000` を動かし、http://localhost:8000/ から開く |
| `ほかの合成が動いています` と出る | 終わるまで待つ |
| 声の合成が進まない | メモリ不足。大きいアプリを閉じる |
| `git push` が断られる | 書きこむ権限がない。フォークから送る |
| ほかの人の変更とぶつかった | `git fetch` のあと `git merge origin/main`。道具が作るファイルでぶつかったら、元のファイルを合わせてから、作り直しをもう一度実行する |

## 8. 言葉

| 言葉 | 意味 |
|---|---|
| 公開フォルダー | `low-voltage/` など、そのまま公開されるフォルダー |
| 台本 | 声にする文と、その読み方を並べたもの |
| 読み | 声を作る道具に渡す文。正しく読ませるために、かなで書くことがある |
| キー | 声 1 行ごとの名前。`intro_p0_b1` なら、`intro` の章の 1 番目のコマ、2 番目の吹き出し（0 から数える） |
| 編の記号 | `fsb` などの短い名前。[production/iso26262-gsn](production/iso26262-gsn/README.md) に一覧がある |

リポジトリ全体の決まりは [CLAUDE.md](CLAUDE.md) にあります。AI に作業を頼むときも、この決まりが使われます。
