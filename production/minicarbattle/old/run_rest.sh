#!/bin/zsh
# 残りの声を、作り直し → 実機編 → 実践編の順で作る
cd "${0:A:h}"; ./run_all.sh; ./run_hw.sh; ./run_pr.sh
