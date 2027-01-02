# このリポジトリの決まり

- 直し方と公開の手順は [CONTRIBUTING.md](CONTRIBUTING.md) にある。作業の前に、直す教材の行を読む。手順が変わったら、同じ PR で手引きも直す。
- `low-voltage/`、`iso26262/`、`gsn/` の `index.html` と音声は道具が作る。直接直さず、`production/` の元を直して `production/remake.py` を実行する。
- 教材を追加、更新するときは、完成したファイルだけでなく、制作に使ったスクリプト、ツール、台本、元データも `production/<教材>/` に入れる。同じ PR に含め、`production/README.md` の表も直す。
- このリポジトリは公開で、`main` がそのまま GitHub Pages に出る。入れる前に、鍵、個人情報、勤め先の情報、再配布できない素材（会場の映像など）が無いことを確かめる。
- 作り直せるもの（1 行ごとの WAV、キャッシュ、ログ）は入れない。
- 見つからない中間成果物は、作り直したものを元のものとして入れず、`production/README.md` の「まだ入っていないもの」に書く。
- 教材の一覧は `index.html` と `README.md` の 2 か所にある。
