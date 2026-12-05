# door.sh KIT SWITCHES OUT : lays the kit, the switch file and the door's take with its path file, runs the probes zz-new, zz-m23 and zz-bat and the range probe; restores the tree
cd /home/user/workspace/wjae
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts
cp /tmp/take-twelfth-door.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts
md5sum src/scenes/pinball/take.json src/scenes/pinball/kit/table-lights.ts
npx tsc --noEmit -p . | head -5
for p in new m23 bat rng2; do cp /tmp/zz-$p.test.ts tests/zz-$p.test.ts; done
NEW_IDS=1 npx vitest run tests/zz-new.test.ts > $3-new.txt 2>&1
npx vitest run tests/zz-m23.test.ts > $3-m23.txt 2>&1
BAT_OUT=$3-bat.txt npx vitest run tests/zz-bat.test.ts > $3-batrun.txt 2>&1
RNG_OUT=$3-rng.txt npx vitest run tests/zz-rng2.test.ts 2>&1 | grep -E "Tests|FAIL|Error" | head -5
for p in new m23 bat rng2; do rm tests/zz-$p.test.ts; done
git checkout HEAD -- src/scenes/pinball; git status --short; echo DOORDONE
