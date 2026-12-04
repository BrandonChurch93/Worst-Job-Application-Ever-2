set -o pipefail
L=/tmp/fl/mend.log
list=""; for f in $(seq 9668 9715) 9954 10068 10069 10070 10071 10200 10411 10412 10413; do [ -f /tmp/fl/mend-cb/f$(printf %06d $f).png ] || list="$list,$f"; done; list=${list#,}
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames $list --out /tmp/fl/mend-cb --format preview --tier draft >> $L 2>&1; echo "EXIT mend-cb-rest $? $(date -u)" >> $L
