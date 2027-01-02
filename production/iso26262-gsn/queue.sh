#!/bin/zsh
# ほかの Irodori-TTS の合成が5分続けて止まっているときだけ、章ごとに合成する。最後に聞き取り検査
cd "${0:A:h}"; export HF_HUB_OFFLINE=1
busy() { pgrep -f 'elearning/tools/run_(all|hw)\.sh|make_voice\.py|Irodori-TTS/\.venv/bin/python' >/dev/null }
idle() { local n=0; while (( n < $1 )); do if busy; then n=0; else (( n++ )); fi; sleep 20; done }
idle 15; echo "=== 開始 $(date +%H:%M:%S)"
for n in {1..8}; do
  m=out/slides/s00$n.m4a
  for try in 1 2 3; do
    [[ -f $m ]] && break
    idle 2
    uv run --project ../Irodori-TTS --no-sync python tts.py build --slides $n 2>&1 | grep --line-buffered -v -E '^\[timing\]|[Ww]arn' >> build.log
  done
  [[ -f $m ]] && echo "章 $n 完了 $(date +%H:%M:%S)" || echo "NG 章 $n"
done
idle 1; python3 ../asr_check.py "$PWD"
echo "=== 終了 $(date +%H:%M:%S)"
