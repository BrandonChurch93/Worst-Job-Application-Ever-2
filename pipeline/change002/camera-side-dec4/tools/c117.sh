cd /tmp/k1/wslam
echo "START $(date -u +%H:%M:%SZ) WSLAM $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
T="tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/c8s-sky.test.ts tests/c8-wounds.test.ts tests/c8-wounds-heave.test.ts tests/k-bar.test.ts tests/c8s-acting.test.ts"
for v in b a; do
  cp /tmp/k1/shots-commit-trial10-$v.ts src/boss/film/shots.ts
  npx tsc --noEmit -p . > /tmp/k1/c117-tsc-$v.log 2>&1; echo "C117 TSC $v EXIT $? $(date -u)"
  npx vitest run $T > /tmp/k1/c117-test-$v.log 2>&1; echo "C117 TESTS $v EXIT $? $(date -u)"
done
git checkout HEAD -- src/boss/film/shots.ts; echo "C117 RESTORE EXIT $? dirty [$(git status --short | tr '\n' ' ')]"
echo C117 CHAIN DONE
