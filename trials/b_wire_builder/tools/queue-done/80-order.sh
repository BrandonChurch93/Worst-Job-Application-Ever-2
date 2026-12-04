set -o pipefail
J=/tmp/fl/j16.log
cd /tmp/j16 && node scratch-frames.mjs --frames 7700,7640 --out /tmp/fl/ord-j16 --format preview --tier draft >> $J 2>&1; echo "EXIT ord-j16 $? $(date -u)" >> $J
cd /tmp/m1 && node scratch-frames.mjs --frames 7700,7640 --out /tmp/fl/ord-m1 --format preview --tier draft >> $J 2>&1; echo "EXIT ord-m1 $? $(date -u)" >> $J
