#!/bin/zsh
# 実践編の声。run_hw.sh が終わるのを待ってから作る
cd "${0:A:h}"; export HF_HUB_OFFLINE=1
while pgrep -f tools/run_hw.sh >/dev/null; do sleep 30; done
U=(12-1 12-2 12-3 13-1 13-2 13-3 13-4 13-5 14-1 14-2 14-3 15-1 15-2 15-3 16-1 16-2 16-3 16-4 16-5 16-6 16-7 10-5 10-6)
for u in m$^U t$^U $U; do
  for try in 1 2 3; do [[ -f ../voice/$u.mp3 ]] && break
    uv run --project ~/jambe/Irodori-TTS --no-sync python make_voice.py build $u 2>&1 | grep --line-buffered -vE '^\[timing\]|[Ww]arn'; done
  [[ -f ../voice/$u.mp3 ]] || echo "NG $u"
done; echo "PRDONE $(ls ../voice | wc -l)"
