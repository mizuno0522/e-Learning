# ミニカーバトル e-Learning

自動運転ミニカーバトルを、マンガと実験で学ぶ教材です。対象は、自動運転や電子工作にはじめて取り組む方です。ブラウザだけで動き、インストールもログインも要りません。

**教材を開く： https://mizuno0522.github.io/e-Learning/minicarbattle/**

| 編 | 単元 | 内容 | ラボ |
|---|---|---|---|
| 基礎編 | 13 | 競技のしくみ、車の目と足、自分で走らせる | なし（続きは次の編へ） |
| 実機編 | 20 | ラジコンの部品、電圧と電流、共通の GND、配線、センサーとカメラの取り付け、安全な動かし方 | ピットラボ：壊れた車を、測って直す |
| ROS2編 | 14 | 命令の読み方、ノード、トピック、故障の探し方 | つなぎラボ：本物と同じ命令を打って、車を直す |
| 実践編 | 26 | 測り方、5 つの設定のしくみ、自分のプログラム、AI の育て方（コーチ・模倣学習・強化学習）、実車と本番への備え | 走行ラボ：車の設定を変えて、計画・修正・テスト・判断・本番を回す |

車がなくても学べます。その場合は「基礎編 → 実践編」、自分の車を作る場合は「基礎編 → 実機編 → ROS2編 → 実践編」の順がおすすめです。

1 単元は「マンガ → 動く解説 → 試す → 確かめる」の 4 つで、5 分から 10 分ほどです。

## Google Colab のノート

どちらも Google アカウントが要ります。

- **[AI の力を借りて、ミニカーを速くしよう](https://colab.research.google.com/github/mizuno0522/e-Learning/blob/main/minicarbattle/colab/minicar_ai_lab.ipynb)**：AI コーチ、模倣学習、強化学習、弱い所の探し方。実践編の「AI の力を借りる」の続きです。プログラムは、講座「AI プログラミングラボ 2026」の演習で作者が書いた [aiprogramming](https://github.com/mizuno0522/aiprogramming)（MIT ライセンス）を読みこんで使います。
- **[カメラの絵で走る AI を学習させる](https://colab.research.google.com/github/mizuno0522/e-Learning/blob/main/minicarbattle/colab/minicar_ai.ipynb)**：カメラの絵から「次に向かう点」を当てる AI を、いちから学習させます。絵はすべてプログラムで描いたもので、実際の会場や人の写真は使っていません。

## 2026 年大会版です

コースの形、寸法、得点の決まりは 2026 年のもので、2027 年の内容は分かりません。大会に出るときは、主催者がその年に出したレギュレーションを確かめてください。この教材は大会の参加者が作った非公式のもので、主催者が作ったもの、認めたものではありません。

## 手元で開く

このリポジトリを保存して、`minicarbattle` フォルダーで次を実行し、ブラウザで http://localhost:8000 を開きます。

```bash
python3 -m http.server 8000
```

「できた」の印とラボの記録は、使っているブラウザの中だけに残ります。外へは送りません。文字の形（フォント）だけは Google Fonts から読みこみます。

## 関連するもの

- [JetRacer sim](https://github.com/mizuno0522/jetracer_sim)：ROS 2 と Unity の本格的なシミュレーター
- [minicarbattle2026](https://github.com/mizuno0522/minicarbattle2026)：実車 M-05（タミヤのラジコンの M-05 シャーシで作った車）のプログラム

## 間違いを見つけたら

Issues で、単元の番号（例：9-5）と一緒に知らせてください。

## 教材を直す

はじめて直す人のための手順は、[教材の手引き](../production/minicarbattle/README.md) にあります。文章の直し方、確認ページの使い方、声の作り方、公開のしかたを書いています。

## 利用条件

プログラムは [MIT ライセンス](../LICENSE)、文章・絵・音声は [LICENSE-CONTENT.md](LICENSE-CONTENT.md) をご覧ください。教材の構成は [RumiCar e-Learning](https://www.rumicar.com/learn/?lang=ja) を参考にし、絵・文・プログラムは新しく作りました。
