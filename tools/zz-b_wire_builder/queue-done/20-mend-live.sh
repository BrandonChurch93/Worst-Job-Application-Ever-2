set -o pipefail
L=/tmp/fl/mend.log
T=6,15,24,27.5,30,33,36,38,41,45,50
cd /tmp/m0 && node scratch-live.mjs --at $T --live high --out /tmp/fl/mend-live-before --format preview >> $L 2>&1; echo "EXIT mend-live-before $? $(date -u)" >> $L
cd /tmp/m1 && node scratch-live.mjs --at $T --live high --out /tmp/fl/mend-live-after --format preview >> $L 2>&1; echo "EXIT mend-live-after $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-before /tmp/fl/mend-live-after >> $L 2>&1; echo "EXIT mend-live-0px $? $(date -u)" >> $L
