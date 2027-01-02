#!/bin/zsh
# 使い方: redo.sh <編> <章 例 2-5 または 2,4> <行 s002_01 ...>   先に、直す行の wav と章の m4a をよけておく。空きを待って作り直し、聞き取り検査をする
cd "${0:A:h}"; export HF_HUB_OFFLINE=1 DECK="$PWD/t/$1"; S=$2; shift 2
c=0; while (( c < 2 )); do if pgrep -f 'make_voice\.py|Irodori-TTS/\.venv/bin/python' >/dev/null; then c=0; else (( c++ )); fi; sleep 2; done
echo "start $(date +%T)"
uv run --project ../Irodori-TTS --no-sync python tts.py build --slides $S 2>&1 | grep -E 'wav |完了|rror'
for x in $*; do ls $DECK/out/lines/${x}_*.wav >/dev/null || { echo "失敗: $x がない"; exit 1; }; done
python3 ../asr_check.py "$DECK" "$@"; cat $DECK/asr_report.txt; echo "end $(date +%T)"
