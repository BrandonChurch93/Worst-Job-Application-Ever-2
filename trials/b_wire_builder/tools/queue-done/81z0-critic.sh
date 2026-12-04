set -o pipefail
L=/tmp/fl/mend.log
cd /tmp/f5 && node scratch-frames.mjs --frames 10119,10120,10121,10122,10123,10124,10125,10126,10127,10128,10129,10170,10190 --out /tmp/fl/mend-f5 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f5-words $? $(date -u)" >> $L
cd /tmp/f4 && node scratch-frames.mjs --frames 10170,10190 --out /tmp/fl/mend-f4 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f4-words $? $(date -u)" >> $L
