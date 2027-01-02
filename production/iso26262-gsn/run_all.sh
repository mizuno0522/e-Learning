#!/bin/zsh
# スライドごとに別プロセスで合成する（MPS のメモリ増加で落ちるのを避ける）。落ちたら3回まで再試行
cd "${0:A:h}"
echo "=== start $(date +%H:%M:%S)" >> build.log
rc=0
for n in {1..8}; do
  [[ -f out/slides/s$(printf %03d $n).m4a ]] && continue
  ok=1
  for try in 1 2 3; do
    uv run --project ../Irodori-TTS --no-sync python tts.py build --slides $n 2>&1 | grep --line-buffered -v -E '^\[timing\]|[Ww]arn' >> build.log
    [[ -f out/slides/s$(printf %03d $n).m4a ]] && { ok=0; break; }
    echo "=== retry slide $n ($try)" >> build.log; sleep 20
  done
  (( ok )) && rc=1
done
echo "=== alldone $(date +%H:%M:%S) rc=$rc" >> build.log
exit $rc
