set -o pipefail
L=/tmp/fl/mend.log
list=""; for f in $(seq 9668 9715) 9954 10068 10069 10070 10071; do [ -f /tmp/fl/mend-f5/f$(printf %06d $f).png ] || list="$list,$f"; done; list=${list#,}
cd /tmp/f5 && node scratch-frames.mjs --frames $list --out /tmp/fl/mend-f5 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f5-rest $? $(date -u)" >> $L
