cd /tmp/c8s-chk
node pipeline/change002/c8s-arena-frames.mjs --base /tmp/c8s-base >/tmp/frE.log 2>&1; echo "EXIT $?" >>/tmp/frE.log
npx tsc --noEmit -p . >/tmp/tscE.log 2>&1; echo "TSC EXIT $?" >>/tmp/tscE.log
npx vitest run tests/c8s-arena tests/arena tests/b-camera.test.ts tests/k-fight-shots.test.ts tests/k-film-path.test.ts tests/c8-wounds.test.ts tests/c8-breaks.test.ts >/tmp/vtE.log 2>&1; echo "VITEST EXIT $?" >>/tmp/vtE.log
echo PARTDONE >/tmp/chk8.part
npx vitest run >/tmp/suiteE.log 2>&1; echo "SUITE EXIT $?" >>/tmp/suiteE.log
echo ALLDONE >/tmp/chk8.done
