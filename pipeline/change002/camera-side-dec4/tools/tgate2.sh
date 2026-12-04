cd /tmp/k1/reh
N=/tmp/k1/camera-NEW-name-line-k-fight-shots.patch
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
git apply --check $P; echo "$T APPLY CHECK EXIT $?"
git apply $P; echo "$T FINAL LAID EXIT $?"
if [ -n "$R" ]; then git apply $R; echo "$T RIDER LAID EXIT $?"; fi
git apply $N; echo "$T NAME LAID EXIT $?"
echo "$T shots $(md5sum < src/boss/film/shots.ts | cut -c1-8) lens-test $(md5sum < tests/k-fight-lens.test.ts | cut -c1-8) long-test $(md5sum < tests/k-fight-long.test.ts | cut -c1-8)"
npx vitest run tests/k-*.test.ts > /tmp/k1/$T-vitest.log 2>&1; echo "$T K TESTS EXIT $?"
npx vitest run tests/k-fight-long.test.ts tests/k-fight-shots.test.ts > /tmp/k1/$T-twin.log 2>&1; echo "$T TWIN AND SHOTS TESTS EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/$T-tsc.log 2>&1; echo "$T TSC EXIT $?"
git apply -R $N; echo "$T NAME UNLAID EXIT $?"
if [ -n "$R" ]; then git apply -R $R; echo "$T RIDER UNLAID EXIT $?"; fi
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ)"
echo $T CHAIN DONE
