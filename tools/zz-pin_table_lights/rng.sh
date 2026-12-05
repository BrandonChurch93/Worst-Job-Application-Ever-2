# rng.sh KIT SWITCHES TAKE(eleventh|new|door|old) OUT : list hash per quarter frame; restores the tree
cd /home/user/workspace/wjae
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts
case $3 in eleventh) cp /tmp/take-eleventh-pipe-standin.json src/scenes/pinball/take.json;; new) cp /tmp/take-twelfth-ramp.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts;; door) cp /tmp/take-twelfth-door.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts;; esac
cp /tmp/zz-rng2.test.ts tests/zz-rng2.test.ts
RNG_OUT=$4 npx vitest run tests/zz-rng2.test.ts 2>&1 | grep -E "Tests|FAIL|Error" | head -5
rm tests/zz-rng2.test.ts; git checkout HEAD -- src/scenes/pinball; git status --short
