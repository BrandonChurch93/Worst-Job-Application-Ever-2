set -o pipefail
L=/tmp/fl/mend.log
T=6,15,24,27.5,30,33,36,38,41,45,50
cd /tmp/m1 && node scratch-live.mjs --at $T --live high --out /tmp/fl/mend-live-gated --format preview >> $L 2>&1; echo "EXIT mend-live-gated $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-before /tmp/fl/mend-live-gated >> $L 2>&1; echo "EXIT mend-live-gated-0px $? $(date -u)" >> $L
cd /tmp/m1 && npx tsc --noEmit --incremental false 2>&1 | tail -5 >> $L; echo "EXIT tsc-mend-gated $? $(date -u)" >> $L
