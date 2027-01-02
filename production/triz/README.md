# クルマ開発のTRIZの手引き

[マンガで学ぶ クルマ開発のTRIZ](https://mizuno0522.github.io/e-Learning/triz/)を直す手順です。準備と公開の流れは [CONTRIBUTING.md](../../CONTRIBUTING.md) にあります。コマンドは、リポジトリのいちばん上のフォルダーで実行します。

## 直すファイル

公開フォルダーの `triz/` を、そのまま直します。

| 直すもの | ファイル |
|---|---|
| マンガのセリフ、絵、選択肢、「ここがポイント」 | `triz/manga.js` の `MANGA` |
| くわしい解説、演習の説明、用語集、出典 | `triz/index.html` |
| 40の発明原理、使う章の表（`USE`）、マトリクスの抜粋、確認問題 | `triz/data.js` |
| 車の数値、場面、ダンパーの決め方 | `triz/sim.js` |
| 演習の画面、目標に届いたかの文 | `triz/app.js` の `LABS`、実践編は `CALC` |
| 読み | `production/triz/yomi.py` |
| `triz/voice.js`、`triz/voice/`、`made.json` | **道具が作る。直接直さない** |

`triz/sim.js` の数値を変えたら、**解説、演習の文、確認問題が結果と合っているか**を見直します。今の数値では、次のようになります。目標は、突き上げ 6.5 m/s² 以下、傾き 3.0 度以下です。

| 条件 | 結果 |
|---|---|
| 硬さを1つに決める（目盛り1〜10） | 両方に届く硬さはない。中くらいでは、どちらも届かない |
| 曲がるときだけ硬くする（1 と 8） | 段差だけ、車線変更だけなら届く。切り替えの遅れは 0.20 秒まで |
| 車線変更のすぐ後に段差 | 切り替えは届かない。連続可変と先読みは届く |
| 満載 | 硬さの上限が 10 なら、連続可変と先読みが届く |

8章の2つ目の演習（`stack`）は4つの案を全部、実践編の骨組み（重さ1.9kg以下、力10kN以上）、充電、荷室は3つ以上の案を重ねると、目標に届きます。数値を変えたら、ここも確かめてください。

画像 `og.png` は `python3 production/triz/make_og.py` で作ります（Google Chrome が要ります）。

## 文章を直したら

マンガのセリフか「ここがポイント」を直したら、次を実行します。

```bash
python3 production/triz/make_voice.py list
```

文や読みが変わり、声が合わなくなった行が出ます。読みが違っていたら `yomi.py` を直します。同じ言葉を全部直すなら `TERM`、その行だけなら `FIX` です。

次のどちらかを選びます。

**声を作る**（準備は [CONTRIBUTING.md の 6](../../CONTRIBUTING.md#6-声を作る準備)）

```bash
uv run --project production/Irodori-TTS --no-sync python production/triz/make_voice.py build
```

`list` に出た行だけを作ります。同じ行をもう一度作るときは、後ろにキーを書きます（例：`build t1-1-1`）。できた `triz/voice/<キー>.mp3` は、**必ず聞きます**。Apple シリコンの Mac なら、`python3 production/triz/make_voice.py check` で、文字に起こして台本と並べられます。

**その行を声なしにする**

```bash
python3 production/triz/make_voice.py page
```

## キー

`t1-2-1` は、1章の2コマ目の、1つ目のセリフです。`t1-a-1` と `t1-b-1` は選んだ後の場面、`t1-pt` は「ここがポイント」です。コマを途中に足すと、後ろのキーがずれ、声は作り直しになります。

## 声

話す人は、`na` ナレーション、`n` ナギ、`t` トワ先輩、`i` イワオさん、`c` プロト（車）です。見本は `voices/` にあります。`na` は機能安全の教材と同じ声です。どれも、文章の説明から作った架空の声です。
