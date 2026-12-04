set -o pipefail
L=/tmp/fl/sky.log
cd /tmp/j16on && node scratch-live.mjs --at 6,15,24,27.5,30,33,36,38,41,45,50 --live high --out /tmp/fl/live-seven --format preview >> $L 2>&1; echo "EXIT live-seven $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-gated /tmp/fl/live-seven >> $L 2>&1; echo "EXIT live-seven-0px $? $(date -u)" >> $L
