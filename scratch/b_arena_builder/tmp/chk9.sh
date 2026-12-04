cd /tmp/c8s-chk
git fetch -q /home/user/workspace/wjae agent/c8s-arena && git checkout -q --detach FETCH_HEAD
git log --oneline -1 > /tmp/chk9.log
node pipeline/change002/c8s-arena-frames.mjs --base /tmp/c8s-base > /tmp/chk9-frames.log 2>&1; echo "EXIT $?" >> /tmp/chk9-frames.log
npx tsc --noEmit -p . > /tmp/chk9-tsc.log 2>&1; echo "TSC EXIT $?" >> /tmp/chk9-tsc.log
npx vitest run tests/c8s-arena tests/arena tests/b-finish.test.ts tests/c8-wounds-wisps.test.ts tests/b-camera.test.ts tests/k-fight-shots.test.ts tests/k-film-path.test.ts tests/c8-wounds.test.ts tests/c8-breaks.test.ts > /tmp/chk9-vitest.log 2>&1; echo "VITEST EXIT $?" >> /tmp/chk9-vitest.log
touch /tmp/chk9.done
