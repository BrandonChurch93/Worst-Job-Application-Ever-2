set -o pipefail
L=/tmp/fl/mend.log
F=9300,9400,9450,10200,10300,11000
cd /tmp/m0on && node scratch-frames.mjs --frames $F --out /tmp/fl/mend-on-before --format preview --tier draft >> $L 2>&1; echo "EXIT mend-on-before $? $(date -u)" >> $L
cd /tmp/m1on && node scratch-frames.mjs --frames $F --out /tmp/fl/mend-on-after --format preview --tier draft >> $L 2>&1; echo "EXIT mend-on-after $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-on-before /tmp/fl/mend-on-after >> $L 2>&1; echo "EXIT mend-on-compare $? $(date -u)" >> $L
