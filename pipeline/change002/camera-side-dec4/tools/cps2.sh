cd /tmp/k1/reh
P=/tmp/k1/camera-FINAL-on-a4eee659.patch
S=/tmp/k1/sky-test-walks-the-drawn-rows-PROPOSAL.patch
echo "START $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')]"
git apply $S; echo "$T SKY MEND LAID EXIT $?"
npx vitest run tests/c8s-sky.test.ts > /tmp/k1/$T-tip-sky.log 2>&1; echo "$T WHOLE SKY TEST ON TIP WITH MEND EXIT $?"
git apply $P; echo "$T FINAL LAID EXIT $?"
npx vitest run tests/c8s-sky.test.ts > /tmp/k1/$T-fin-sky.log 2>&1; echo "$T WHOLE SKY TEST ON FINAL WITH MEND EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/$T-tsc.log 2>&1; echo "$T TSC EXIT $?"
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
git apply -R $S; echo "$T SKY MEND UNLAID EXIT $?"
echo "$T RESTORE dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ)"
echo $T CHAIN DONE
