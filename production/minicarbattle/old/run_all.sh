#!/bin/zsh
# 単元ごとに別プロセスで作る（メモリ不足で落ちるのを避ける）。できた分は飛ばす
cd "${0:A:h}"; export HF_HUB_OFFLINE=1
for u in t1-1 t1-2 t1-3 t2-1 t2-2 t2-3 t2-4 t2-5 t3-1 t3-2 t3-3 t3-4 t3-5 t4-1 t4-2 t4-3 t4-4 l-0 l-plan l-do l-check l-act l-race l-hand l-code r-0 r-1 r-2 r-3 r-4 r-5 r-6 r-7 r-8 1-1 1-2 1-3 2-1 2-2 2-3 2-4 2-5 3-1 3-2 3-3 3-4 3-5 4-1 4-2 4-3 4-4 m1-1 m1-2 m1-3 m2-1 m2-2 m2-3 m2-4 m2-5 m3-1 m3-2 m3-3 m3-4 m3-5 m4-1 m4-2 m4-3 m4-4 m5-1 m5-2 m5-3 m5-4 m5-5 m5-6 m5-7 m6-1 m6-2 m6-3 m6-4 m7-1 m7-2 m7-3 m7-4 t5-1 t5-2 t5-3 t5-4 t5-5 t5-6 t5-7 t6-1 t6-2 t6-3 t6-4 t7-1 t7-2 t7-3 t7-4 5-1 5-2 5-3 5-4 5-5 5-6 5-7 6-1 6-2 6-3 6-4 7-1 7-2 7-3 7-4; do
  for try in 1 2 3; do [[ -f ../voice/$u.mp3 ]] && break
    uv run --project ~/jambe/Irodori-TTS --no-sync python make_voice.py build $u 2>&1 | grep --line-buffered -vE '^\[timing\]|[Ww]arn'; done
  [[ -f ../voice/$u.mp3 ]] || echo "NG $u"
done; echo "ALLDONE $(ls ../voice | wc -l)"
