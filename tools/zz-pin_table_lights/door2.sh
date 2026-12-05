# door2.sh KIT SWITCHES OUT : lays the kit, the switch file and the door's take with its path file and runs the probe zz-door2; restores the tree
cd /home/user/workspace/wjae
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts
cp /tmp/take-twelfth-door.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts
cp /tmp/zz-door2.test.ts tests/zz-door2.test.ts
npx vitest run tests/zz-door2.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > $3
rm tests/zz-door2.test.ts; git checkout HEAD -- src/scenes/pinball; git status --short
