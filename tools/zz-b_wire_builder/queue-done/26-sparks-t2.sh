set -o pipefail
L=/tmp/fl/sparks.log
cd /tmp/d8 && node scratch-trace.mjs --frames 10098 --out /tmp/fl/sparks-t2 --format preview --tier draft --off ";blow-sparks;boss-look1-fx;boss-look1-shade" >> $L 2>&1; echo "EXIT sparks-t2 $? $(date -u)" >> $L
