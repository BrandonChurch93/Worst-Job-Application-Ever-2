cd /tmp/k1/reh
P=/tmp/k1/camera-FINAL-on-a4eee659.patch
git apply $P; echo "$T FINAL LAID EXIT $?"
for t in $TRS; do cp /tmp/k1/shots-$t.ts src/boss/film/shots.ts; cp /tmp/k1/zz-probe-c.ts tests/zz-probe.test.ts; npx vitest run tests/zz-probe.test.ts > /tmp/k1/$T-$t.log 2>&1; echo "$T PROBE $t EXIT $?"; rm -f tests/zz-probe.test.ts; done
cp /tmp/k1/shots-n9.ts src/boss/film/shots.ts
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
echo "$T RESTORE dirty [$(git status --short | tr '\n' ' ')]"
echo $T CHAIN DONE
