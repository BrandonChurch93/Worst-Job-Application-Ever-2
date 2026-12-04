set -o pipefail
L=/tmp/fl/bb.log
cd /tmp/d12 && node scratch-frames.mjs --frames 10411,10420,10430 --out /tmp/fl/bb-d12 --format preview --tier draft >> $L 2>&1; echo "EXIT bb-d12 $? $(date -u)" >> $L
cd /tmp/d12 && node scratch-frames.mjs --frames 10078,10108,10110,10114,10118,10130,10150 --out /tmp/fl/walk-d12 --format preview --tier draft >> $L 2>&1; echo "EXIT walk-d12 $? $(date -u)" >> $L
cd /tmp/m9 && node scratch-frames.mjs --frames 10108 --out /tmp/fl/one-m9 --format preview --tier draft >> $L 2>&1; echo "EXIT one-m9 $? $(date -u)" >> $L
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 10108 --out /tmp/fl/one-cb --format preview --tier draft >> $L 2>&1; echo "EXIT one-cb $? $(date -u)" >> $L
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 10078,10108 --out /tmp/fl/two-cb --format preview --tier draft >> $L 2>&1; echo "EXIT two-cb $? $(date -u)" >> $L
J=/tmp/fl/j16.log
cd /tmp/j16 && npx tsc --noEmit -p . > /tmp/fl/scr/tsc-j16b.txt 2>&1; echo "EXIT tsc-j16b $? $(date -u)" >> $J
cp /tmp/fl/zz-units.test.ts /tmp/j16/tests/zz-units.test.ts; cd /tmp/j16 && npx vitest run tests/zz-units.test.ts > /tmp/fl/scr/units-j16b.txt 2>&1; echo "EXIT units-j16b $? $(date -u)" >> $J; rm -f /tmp/j16/tests/zz-units.test.ts
cp /tmp/fl/zz-units.test.ts /tmp/j16on/tests/zz-units.test.ts; cd /tmp/j16on && npx vitest run tests/zz-units.test.ts > /tmp/fl/scr/units-j16bon.txt 2>&1; echo "EXIT units-j16bon $? $(date -u)" >> $J; rm -f /tmp/j16on/tests/zz-units.test.ts
cd /tmp/j16 && npx vitest run tests/c8s-sky.test.ts tests/c8s-step1-pile.test.ts tests/c8s-step1-strips-real-time.test.ts tests/c8s-step1-tug-poses.test.ts tests/c8s-step1-tug-seconds.test.ts tests/step1-script.test.ts tests/step1.test.ts > /tmp/fl/scr/j16b-tests.txt 2>&1; echo "EXIT j16b-tests $? $(date -u)" >> $J
cd /tmp/m1 && npx vitest run tests/c8s-step1-pile.test.ts tests/c8s-step1-strips-real-time.test.ts tests/c8s-step1-tug-poses.test.ts tests/c8s-step1-tug-seconds.test.ts tests/step1-script.test.ts tests/step1.test.ts > /tmp/fl/scr/j16b-tests-before.txt 2>&1; echo "EXIT j16b-tests-before $? $(date -u)" >> $J
S1=1100,1500,1900,2300,2600,2800,2900,3000,3100,3170
cd /tmp/j16 && node scratch-frames.mjs --frames $S1 --out /tmp/fl/j16b-s1 --format preview --tier draft >> $J 2>&1; echo "EXIT j16b-s1 $? $(date -u)" >> $J
cd /tmp/m1 && node scratch-frames.mjs --frames $S1 --out /tmp/fl/j16b-s1-m1 --format preview --tier draft >> $J 2>&1; echo "EXIT j16b-s1-m1 $? $(date -u)" >> $J
F8=7601,7620,7640,7644,7645,7650,7655,7660,7665,7680,7699,7700
cd /tmp/j16 && node scratch-frames.mjs --frames $F8 --out /tmp/fl/j16b-item8 --format preview --tier draft >> $J 2>&1; echo "EXIT j16b-item8 $? $(date -u)" >> $J
cd /tmp/j16 && node scratch-frames.mjs --frames 10250,10310,10370 --out /tmp/fl/j16b-off --format preview --tier draft >> $J 2>&1; echo "EXIT j16b-off $? $(date -u)" >> $J
W=/tmp/fl/wtrace.log
cd /tmp/cb8 && node scratch-trace.mjs --frames 10108 --out /tmp/fl/p108-cb8 --format preview --tier draft --dump yes --off ";fight-fx;finish-quake;arena-ground;arena-wounds;arena-lava;beyond;arena-wreck;stand" >> $W 2>&1; echo "EXIT p108-cb8 $? $(date -u)" >> $W
cd /tmp/m8 && node scratch-trace.mjs --frames 10108 --out /tmp/fl/p108-m8 --format preview --tier draft --dump yes --off ";fight-fx;finish-quake;arena-ground;arena-wounds;arena-lava;beyond;arena-wreck;stand" >> $W 2>&1; echo "EXIT p108-m8 $? $(date -u)" >> $W
