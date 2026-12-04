cd /tmp/c8s-chk
node pipeline/change002/c8s-arena-frames.mjs --base /tmp/c8s-base >/tmp/frC.log 2>&1; echo "EXIT $?" >>/tmp/frC.log
npx tsc --noEmit -p . >/tmp/tscD.log 2>&1; echo "TSC EXIT $?" >>/tmp/tscD.log
npx vitest run tests/c8s-arena tests/arena tests/b-camera.test.ts tests/k-fight-shots.test.ts tests/k-film-path.test.ts tests/c8-wounds.test.ts tests/c8-breaks.test.ts >/tmp/vtD.log 2>&1; echo "VITEST EXIT $?" >>/tmp/vtD.log
echo ALLDONE >/tmp/chk7.done
