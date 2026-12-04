set -o pipefail
L=/tmp/fl/mend.log
cd /tmp/m1 && npx tsc --noEmit --incremental false 2>&1 | tail -5 >> $L; echo "EXIT tsc-mend $? $(date -u)" >> $L
cd /tmp/m1 && npx vitest run tests/c8s-fight-page.test.ts tests/k-film-cues.test.ts tests/k-fight-shots.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Test Files|Tests|FAIL|×" | head -20 >> $L; echo "EXIT mend-tests-m1 $? $(date -u)" >> $L
cd /tmp/m0 && npx vitest run tests/c8s-fight-page.test.ts tests/k-film-cues.test.ts tests/k-fight-shots.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Test Files|Tests|FAIL|×" | head -20 >> $L; echo "EXIT mend-tests-m0 $? $(date -u)" >> $L
F=7400,8000,8927,9000,9300,9600
cd /tmp/m0 && node scratch-frames.mjs --frames $F --out /tmp/fl/mend-off-before --format preview --tier draft >> $L 2>&1; echo "EXIT mend-off-before $? $(date -u)" >> $L
cd /tmp/m1 && node scratch-frames.mjs --frames $F --out /tmp/fl/mend-off-after --format preview --tier draft >> $L 2>&1; echo "EXIT mend-off-after $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-off-before /tmp/fl/mend-off-after >> $L 2>&1; echo "EXIT mend-off-0px $? $(date -u)" >> $L
