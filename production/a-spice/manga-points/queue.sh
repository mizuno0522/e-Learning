#!/bin/zsh
# ミニカーの合成が終わったら（1分続けて止まっていたら）作る。機能安全の queue.sh は5分待つので、こちらが先になる
cd "${0:A:h}"; export HF_HUB_OFFLINE=1
busy() { pgrep -f 'tools/run_(all|hw|pr|rest)\.sh|make_voice\.py|Irodori-TTS/\.venv/bin/python' >/dev/null }
n=0; while (( n < 6 )); do if busy; then n=0; else (( n++ )); fi; sleep 10; done
echo "=== 開始 $(date +%H:%M:%S)"
for n in {1..18}; do
  m=$(printf out/slides/s%03d.m4a $n)
  for try in 1 2 3; do [[ -f $m ]] && break
    uv run --project ../Irodori-TTS --no-sync python make_voice.py build $n 2>&1 | grep --line-buffered -v -E '^\[timing\]|[Ww]arn' >> build.log; done
  [[ -f $m ]] && echo "第$n話 完了 $(date +%H:%M:%S)" || echo "NG 第$n話"
done
python3 make_voice.py asr && python3 make_voice.py mp3
echo "=== 終了 $(date +%H:%M:%S)"
