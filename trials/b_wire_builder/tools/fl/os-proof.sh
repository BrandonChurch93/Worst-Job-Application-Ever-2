set -o pipefail
L=/tmp/fl/os-proof.log
cd /tmp/int && node scratch-frames.mjs --frames 1730,1800,1874 --out /tmp/fl/os-before --format preview --tier draft > /tmp/fl/os-before.txt 2>&1; echo "EXIT os-before $? $(date -u)" >> $L
cd /tmp/d2 && node scratch-frames.mjs --frames 1730,1800,1874 --out /tmp/fl/os-after --format preview --tier draft > /tmp/fl/os-after.txt 2>&1; echo "EXIT os-after $? $(date -u)" >> $L
for f in 1730 1800 1874; do cmp /tmp/fl/os-before/f00$f.png /tmp/fl/os-after/f00$f.png; echo "cmp $f $?" >> $L; done
cd /tmp/os-cb && npx tsc --noEmit --incremental false > /tmp/fl/os-cb-tsc.txt 2>&1; echo "EXIT tsc-os-cb $? $(date -u)" >> $L
npx vitest run tests/wire-arrow-one-sample.test.ts > /tmp/fl/os-cb-test.txt 2>&1; echo "EXIT test-os-cb $? $(date -u)" >> $L
echo "EXIT os-proof 0 $(date -u)" >> $L
