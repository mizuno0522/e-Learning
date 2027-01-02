#!/bin/zsh
# 使い方: queue_ed.sh <編> <前の編>   前の編が終わってから、ほかの合成が止まっている間に章ごとに作り、聞き取り検査をする
cd "${0:A:h}"; export HF_HUB_OFFLINE=1 DECK="$PWD/t/$1"
if [[ $2 == fsb ]]; then while pgrep -f 'kinouanzen-voice/queue\.sh' >/dev/null; do sleep 30; done
else until [[ -f t/$2/done ]]; do sleep 30; done; fi
rm -f $DECK/done
busy() { pgrep -f 'elearning/tools/run_(all|hw)\.sh|make_voice\.py|Irodori-TTS/\.venv/bin/python' >/dev/null }
idle() { local n=0; while (( n < $1 )); do if busy; then n=0; else (( n++ )); fi; sleep 20; done }
idle 2; echo "=== $1 開始 $(date +%H:%M:%S)"
N=$(python3 -c "import json,os;print(len(json.load(open(os.environ['DECK']+'/script.json'))))")
for n in {1..$N}; do
  m=$DECK/out/slides/s00$n.m4a
  for try in 1 2 3; do
    [[ -f $m ]] && break
    idle 2
    uv run --project ../Irodori-TTS --no-sync python tts.py build --slides $n 2>&1 | grep --line-buffered -v -E '^\[timing\]|[Ww]arn' >> $DECK/build.log
  done
  [[ -f $m ]] && echo "章 $n 完了 $(date +%H:%M:%S)" || echo "NG 章 $n"
done
idle 1; python3 ../asr_check.py "$DECK"
touch $DECK/done; echo "=== $1 終了 $(date +%H:%M:%S)"
