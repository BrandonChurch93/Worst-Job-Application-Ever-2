set -o pipefail
L=/tmp/fl/mend.log
FR=$(seq -s, 9668 9715),9954,10068,10069,10070,10071,10411,10412,10413
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames $FR --out /tmp/fl/mend-cb --format preview --tier draft >> $L 2>&1; echo "EXIT mend-cb $? $(date -u)" >> $L
