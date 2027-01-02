#!/bin/zsh
# MPS のメモリ積み上がりを避けるため、章ごとにプロセスを分ける
# 合成ずみの行は飛ばす。tts.py pick で声を替えると、その人の行だけを作り直す。途中で止まっても、もう一度実行すれば続きから進む
python3 "${0:A:h}/tts.py" todo
set -o pipefail
cd "${0:A:h}"
RUN=(uv run --project ../Irodori-TTS --no-sync python)
rc=0
for range in 1-13 14-34 35-49 50-61 62-76 77-89 90-99 100-114; do
  echo "=== $range $(date +%H:%M:%S)" >> build.log
  $RUN tts.py build --slides $range 2>&1 | { grep --line-buffered -v -E '^\[timing\]|[Ww]arn' || true } >> build.log || { echo "FAILED $range" | tee -a build.log; rc=1; }
done
echo "=== done $(date +%H:%M:%S) rc=$rc" >> build.log
python3 tts.py todo
exit $rc
