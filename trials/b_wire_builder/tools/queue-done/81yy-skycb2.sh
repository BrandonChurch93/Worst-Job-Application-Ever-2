set -o pipefail
L=/tmp/fl/sky.log
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 7660,7680 --out /tmp/fl/sky-cb --format preview --tier draft >> $L 2>&1; echo "EXIT sky-cb2 $? $(date -u)" >> $L
