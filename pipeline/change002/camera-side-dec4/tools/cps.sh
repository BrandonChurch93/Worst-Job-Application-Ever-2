cd /tmp/k1/reh
P=/tmp/k1/camera-FINAL-on-a4eee659.patch
echo "START $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')]"
cp /tmp/k1/zz-probe-sky.ts tests/zz-probe.test.ts; npx vitest run tests/zz-probe.test.ts > /tmp/k1/$T-tip.log 2>&1; echo "$T PROBE TIP EXIT $?"
npx vitest run tests/c8s-sky.test.ts -t "leaves the plates" > /tmp/k1/$T-tip-sky.log 2>&1; echo "$T SKY LINE ON TIP EXIT $?"
git apply $P; echo "$T FINAL LAID EXIT $?"
npx vitest run tests/zz-probe.test.ts > /tmp/k1/$T-fin.log 2>&1; echo "$T PROBE FINAL EXIT $?"
npx vitest run tests/c8s-sky.test.ts -t "leaves the plates" > /tmp/k1/$T-fin-sky.log 2>&1; echo "$T SKY LINE ON FINAL EXIT $?"
rm -f tests/zz-probe.test.ts
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
echo "$T RESTORE dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ)"
echo $T CHAIN DONE
