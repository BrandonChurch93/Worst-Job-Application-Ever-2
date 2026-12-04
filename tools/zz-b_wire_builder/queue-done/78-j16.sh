set -o pipefail
L=/tmp/fl/j16.log
cd /tmp/cb8 && node scratch-trace.mjs --frames 10411 --out /tmp/fl/post-cb8 --format preview --tier draft --dump yes --off ";fight-fx;finish-quake;arena-ground;arena-wounds;arena-lava;beyond;arena-wreck;stand" >> /tmp/fl/wtrace.log 2>&1; echo "EXIT post-cb8 $? $(date -u)" >> /tmp/fl/wtrace.log
cd /tmp/m8 && node scratch-trace.mjs --frames 10411 --out /tmp/fl/post-m8 --format preview --tier draft --dump yes --off ";fight-fx;finish-quake;arena-ground;arena-wounds;arena-lava;beyond;arena-wreck;stand" >> /tmp/fl/wtrace.log 2>&1; echo "EXIT post-m8 $? $(date -u)" >> /tmp/fl/wtrace.log
cd /tmp/j16 && npx tsc --noEmit --incremental false 2>&1 | tail -5 >> $L; echo "EXIT tsc-j16 $? $(date -u)" >> $L
cd /tmp/j16 && npx vitest run tests/c8s-sky.test.ts tests/c8s-roomlight.test.ts tests/c8s-boss-caphold.test.ts tests/pinfx.test.ts > /tmp/fl/scr/j16-tests.txt 2>&1; echo "EXIT j16-tests $? $(date -u)" >> $L
cd /tmp/m0 && npx vitest run tests/c8s-sky.test.ts tests/c8s-roomlight.test.ts tests/pinfx.test.ts > /tmp/fl/scr/j16-tests-before.txt 2>&1; echo "EXIT j16-tests-before $? $(date -u)" >> $L
cd /tmp/j16 && node scratch-frames.mjs --frames 10250,10310,10370 --out /tmp/fl/j16-off --format preview --tier draft >> $L 2>&1; echo "EXIT j16-off $? $(date -u)" >> $L
cd /tmp/m1 && node scratch-frames.mjs --frames 10250,10310,10370 --out /tmp/fl/j16-m1 --format preview --tier draft >> $L 2>&1; echo "EXIT j16-m1 $? $(date -u)" >> $L
cd /tmp/j16on && node scratch-frames.mjs --frames 13534,13594,13654 --out /tmp/fl/j16-on --format preview --tier draft >> $L 2>&1; echo "EXIT j16-on $? $(date -u)" >> $L
cd /tmp/m1on && node scratch-frames.mjs --frames 13534,13594,13654 --out /tmp/fl/j16-m1on --format preview --tier draft >> $L 2>&1; echo "EXIT j16-m1on $? $(date -u)" >> $L
F8=7601,7620,7640,7644,7645,7650,7655,7660,7665,7680,7699,7700
cd /tmp/j16 && node scratch-frames.mjs --frames $F8 --out /tmp/fl/j16-item8 --format preview --tier draft >> $L 2>&1; echo "EXIT j16-item8 $? $(date -u)" >> $L
cd /tmp/m1 && node scratch-frames.mjs --frames $F8 --out /tmp/fl/j16-item8-m1 --format preview --tier draft >> $L 2>&1; echo "EXIT j16-item8-m1 $? $(date -u)" >> $L

cd /tmp/m9 && node scratch-frames.mjs --frames 10411,10420,10430 --out /tmp/fl/bb-m9 --format preview --tier draft >> /tmp/fl/bb.log 2>&1; echo "EXIT bb-m9 $? $(date -u)" >> /tmp/fl/bb.log
cd /tmp/m9 && node scratch-frames.mjs --frames 10078,10108,10110,10114,10118,10130,10150 --out /tmp/fl/walk-m9 --format preview --tier draft >> /tmp/fl/bb.log 2>&1; echo "EXIT walk-m9 $? $(date -u)" >> /tmp/fl/bb.log
