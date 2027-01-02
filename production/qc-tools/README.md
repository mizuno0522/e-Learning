# シミュレーションQC道場の手引き

[シミュレーションQC道場](https://mizuno0522.github.io/e-Learning/qc-tools/)を直す手順です。準備と公開の流れは [CONTRIBUTING.md](../../CONTRIBUTING.md) にあります。コマンドは、リポジトリのいちばん上のフォルダーで実行します。

## 直すファイル

公開フォルダーの `qc-tools/` を、そのまま直します。

| 直すもの | ファイル |
|---|---|
| マンガのセリフ、理由、使い方、コツ | `qc-tools/index.html` の `const CH` |
| まとめのセリフと流れ、確認テスト、使いどころの表 | 同じファイルの `SUMMARY`、`QUIZ`、`MAP` |
| ミニ・シミュレーション | 同じファイルの `DEMO` |
| 再生ボタン | `qc-tools/player.js`、`player.css` |
| 読み | `production/qc-tools/yomi.py` |
| 声の一覧 `voice.js`、`audio/`、`made.json` | **道具が作る。直接直さない** |

画像 `og.png` は `python3 production/qc-tools/make_og.py` で作ります（Google Chrome が要ります）。

## 文章を直したら

声のある文を直したら、次を実行します。題名、マンガ、理由、使い方、コツ、まとめの流れに声があります。

```bash
python3 production/qc-tools/make_voice.py list
```

文や読みが変わり、声が合わなくなった行が出ます。読みは自動で作られるので、正しいかを見ます。違っていたら `yomi.py` を直します。同じ言葉を全部直すなら `TERM`、その行だけなら `FIX` です。

次のどちらかを選びます。

**声を作る**（準備は [CONTRIBUTING.md の 6](../../CONTRIBUTING.md#6-声を作る準備)）

```bash
uv run --project production/Irodori-TTS --no-sync python production/qc-tools/make_voice.py build
```

`list` に出た行だけを作ります。同じ行をもう一度作るときは、後ろにキーを書きます（例：`build graph_p1`）。途中で止めても、同じコマンドで続きから進みます。一度も声を作っていない間は、全部の 119 行を作るので、何時間もかかります。

できた `qc-tools/audio/<キー>.mp3` は、**必ず聞きます**。Apple シリコンの Mac なら、`python3 production/qc-tools/make_voice.py check` で、文字に起こして台本と並べられます。

**その行を声なしにする**

```bash
python3 production/qc-tools/make_voice.py page
```

文が変わった行は再生されず、次の行へ進みます。声が 1 つもない話には「音声は準備中です」と出ます。

## キー

`graph_p1` は「グラフ」の話の 2 番目のコマです（0 から数える）。

| 記号 | 読むもの |
|---|---|
| `_t` | 題名 |
| `_p0` | マンガのコマ |
| `_w0` | 「必要な理由」の 1 文目 |
| `_s0` | 「使い方」の 1 つ目 |
| `_c0` | 「現場のコツ」の 1 文目 |

話は `graph`、`check`、`pareto`、`fishbone`、`scatter`、`hist`、`control`、`summary`。コマや文を途中に足すと、後ろのキーがずれ、声は作り直しになります。

## 声

話す人は、`n` ナレーション、`m` ミユ、`s` 品田先生です。見本は `voices/` にあります。`n` は機能安全の教材と同じ声です。どれも、文章の説明から作った架空の声です。

## 元のページ

[Claude のページ](https://claude.ai/artifact/7MiaFJd3qSmLwv5GVjErBW)から作りました。このリポジトリの中身を正とします。移すときに、2 か所の文を直しました。

- 第3話：「8割近く」を「8割を超えてる」に（第2話の集計では 82 件中 67 件で、82%）
- 第3話のコツ：「下の図」を「上のパレート図」に（図はコツより上にある）
