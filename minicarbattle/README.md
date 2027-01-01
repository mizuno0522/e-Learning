# ミニカーバトル e-Learning

自動運転ミニカーバトルを、マンガと実験で学ぶ教材です。対象は、自動運転や電子工作にはじめて取り組む方です。ブラウザだけで動き、インストールもログインも要りません。

**教材を開く： https://mizuno0522.github.io/e-Learning/minicarbattle/**

| 編 | 単元 | 内容 | ラボ |
|---|---|---|---|
| 基本編 | 17 | コース、センサー、走行ライン、改善の回し方 | 走行ラボ：車の設定を変えて、計画・修正・テスト・判断・本番を回す |
| ROS 2 編 | 15 | 命令の読み方、ノード、トピック、故障の探し方 | つなぎラボ：本物と同じ命令を打って、車を直す |
| 実機編 | 20 | ラジコンの部品、電圧と電流、共通の GND、配線、センサー、安全な動かし方 | ピットラボ：壊れた車を、測って直す |

1 単元は「マンガ → 動く解説 → 試す → 確かめる」の 4 つで、5 分から 10 分ほどです。

## AI を学習させるノート

カメラの絵から「次に向かう点」を当てる AI を、いちから学習させて走らせます。[Google Colab で開く](https://colab.research.google.com/github/mizuno0522/e-Learning/blob/main/minicarbattle/colab/minicar_ai.ipynb)（Google アカウントが要ります）。ノートの中身は [colab/minicar_ai.ipynb](colab/minicar_ai.ipynb) にあります。絵はすべてプログラムで描いたもので、実際の会場や人の写真は使っていません。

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
- [minicarbattle2026](https://github.com/mizuno0522/minicarbattle2026)：実車 M-05 のプログラム

## 間違いを見つけたら

Issues で、単元の番号（例：9-5）と一緒に知らせてください。

## 利用条件

プログラムは [MIT ライセンス](../LICENSE)、文章・絵・音声は [LICENSE-CONTENT.md](LICENSE-CONTENT.md) をご覧ください。教材の構成は [RumiCar e-Learning](https://www.rumicar.com/learn/?lang=ja) を参考にし、絵・文・プログラムは新しく作りました。
