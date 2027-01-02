#!/bin/zsh
# 実機編の声。run_all.sh が終わるのを待ってから作る
cd "${0:A:h}"; export HF_HUB_OFFLINE=1
while pgrep -f tools/run_all.sh >/dev/null; do sleep 30; done
U=(8-1 8-2 8-3 8-4 8-5 9-1 9-2 9-3 9-4 9-5 9-6 9-7 10-1 10-2 10-3 10-4 11-1 11-2 11-3 11-4)
for u in m$^U t$^U p-{0..7} $U; do
  for try in 1 2 3; do [[ -f ../voice/$u.mp3 ]] && break
    uv run --project ~/jambe/Irodori-TTS --no-sync python make_voice.py build $u 2>&1 | grep --line-buffered -vE '^\[timing\]|[Ww]arn'; done
  [[ -f ../voice/$u.mp3 ]] || echo "NG $u"
done; echo "HWDONE $(ls ../voice | wc -l)"
