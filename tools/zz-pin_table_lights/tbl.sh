# tbl.sh KIT SWITCHES TAKE(new|door) TABLE(md5 start of a file /tmp/table-parts.<start>.ts, or own) OUT : lays the kit, the switch file, the take with its path file and a table kit, runs the probe zz-rng3; restores the tree
cd /home/user/workspace/wjae
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts
case $3 in new) cp /tmp/take-twelfth-ramp.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts;; door) cp /tmp/take-twelfth-door.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts;; esac
if [ $4 != own ]; then cp /tmp/table-parts.$4.ts src/scenes/pinball/kit/table-parts.ts; fi
md5sum src/scenes/pinball/kit/table-parts.ts src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/take.json | cut -c1-80
npx tsc --noEmit -p . | head -5
cp /tmp/zz-rng3.test.ts tests/zz-rng3.test.ts
RNG_OUT=$5 npx vitest run tests/zz-rng3.test.ts 2>&1 | grep -E "Tests|FAIL|Error" | head -5
rm tests/zz-rng3.test.ts; git checkout HEAD -- src/scenes/pinball; git status --short
