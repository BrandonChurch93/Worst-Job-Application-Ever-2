cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) branch $(git branch --show-current) dirty [$(git status --short | tr '\n' ' ')] free $(df --output=avail -m / | tail -1)"
cp /home/user/workspace/wja/pipeline/change002/zz-cuts.mjs pipeline/change002/zz-cuts.mjs
python3 /tmp/k1/lon.py; echo "C130 LON EXIT $?"
rm -rf /tmp/k1/sd981; mkdir -p /tmp/k1/sd981
node pipeline/change002/zz-cuts.mjs --format preview --frames 9620 --name C1 --out /tmp/k1/sd981 --tier draft > /tmp/k1/c130-cuts.log 2>&1; echo "C130 CUTS EXIT $? $(date -u)"
rm -f pipeline/change002/zz-cuts.mjs; git checkout HEAD -- src/film-order.json
echo "C130 CLEAN: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
git apply /tmp/k1/camera-a9-stump-az143-on-j24-fight-wip.patch; echo "C130 APPLY A9 EXIT $? dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c130-tsc.log 2>&1; echo "C130 TSC EXIT $? $(date -u)"
npx vitest run tests/c8-wounds-blown.test.ts tests/c8-wounds-heave.test.ts tests/c8-wounds.test.ts tests/c8s-acting.test.ts tests/c8s-arena-lava.test.ts tests/c8s-arena-load.test.ts tests/c8s-boss-kick.test.ts tests/c8s-sky.test.ts tests/k-bar.test.ts tests/k-fight-lens.test.ts tests/k-fight-shots.test.ts tests/k-film-path.test.ts > /tmp/k1/c130-tests.log 2>&1; echo "C130 TESTS EXIT $? $(date -u)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C130 CHAIN DONE
