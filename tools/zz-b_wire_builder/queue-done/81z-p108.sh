set -o pipefail
W=/tmp/fl/wtrace.log
cd /tmp/m8 && node scratch-trace.mjs --frames 10108 --out /tmp/fl/p108b-m8 --format preview --tier draft --off "finish-fx;arena-finish;power-crater;boss-look1-fx;boss-look1;finish;arena" >> $W 2>&1; echo "EXIT p108b-m8 $? $(date -u)" >> $W
