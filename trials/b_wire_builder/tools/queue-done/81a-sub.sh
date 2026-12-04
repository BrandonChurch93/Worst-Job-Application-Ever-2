set -o pipefail
L=/tmp/fl/mend.log
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 9668,9690,9715,9954,10068,10069,10070,10071,10412,10413 --out /tmp/fl/mend-cb --format preview --tier draft >> $L 2>&1; echo "EXIT mend-cb-sub $? $(date -u)" >> $L
W=10078,10108,10110,10114,10118,10130,10150,10411,10412,10413,10420,10430
cd /tmp/f2 && node scratch-frames.mjs --frames 9668,9690,9715,9954,10068,10069,10070,10071,$W --out /tmp/fl/mend-f2 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f2-sub $? $(date -u)" >> $L
cd /tmp/f3 && node scratch-frames.mjs --frames 9668,9690,9715,9954,10068,10069,10070,10071,$W --out /tmp/fl/mend-f3 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f3-sub $? $(date -u)" >> $L
cd /tmp/f1 && node scratch-frames.mjs --frames 9668,9690,9715,9954,10068,10069,10070,10071,$W --out /tmp/fl/mend-f1 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f1-sub $? $(date -u)" >> $L
cd /tmp/m1 && node scratch-frames.mjs --frames 9668,9690,9715,9954,10068,10069,10070,10071,10412,10413 --out /tmp/fl/mend-m1 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-m1-sub $? $(date -u)" >> $L
cd /tmp/f4 && node scratch-frames.mjs --frames 10078,10108,10110,10114,10118,10130,10140,10150,10200,10411,10412,10413,10420,10430 --out /tmp/fl/mend-f4 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f4-walk $? $(date -u)" >> $L
cd /tmp/f5 && node scratch-frames.mjs --frames 10078,10108,10110,10114,10118,10130,10150,10411 --out /tmp/fl/mend-f5 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f5-walk $? $(date -u)" >> $L
