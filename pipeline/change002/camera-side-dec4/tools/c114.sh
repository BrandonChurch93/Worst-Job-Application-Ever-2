cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
git worktree add --no-checkout -b agent/c8s-camera-slam /tmp/k1/wslam 7b4c3150 > /tmp/k1/c114-wt.log 2>&1; echo "C114 WORKTREE EXIT $?"
cd /tmp/k1/wslam
git sparse-checkout set --no-cone '/*' '!/references/' >> /tmp/k1/c114-wt.log 2>&1; git checkout >> /tmp/k1/c114-wt.log 2>&1; echo "C114 CHECKOUT EXIT $? head $(git rev-parse --short=8 HEAD) branch $(git branch --show-current)"
ln -s /home/user/workspace/wja/node_modules node_modules
cp /tmp/k1/shots-commit-slam.ts src/boss/film/shots.ts
echo "C114 STATUS: $(git status --short | tr '\n' ' ')"
npx tsc --noEmit -p . > /tmp/k1/c114-tsc.log 2>&1; echo "C114 TSC EXIT $? $(date -u)"
npx vitest run tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/c8s-sky.test.ts tests/c8-wounds-front.test.ts tests/c8-wounds.test.ts tests/c8-wounds-heave.test.ts tests/k-bar.test.ts tests/c8s-acting.test.ts > /tmp/k1/c114-test.log 2>&1; echo "C114 TESTS EXIT $? $(date -u)"
echo C114 CHAIN DONE
