#!/bin/bash
# scratch: out/t9/run.sh <the builder's head> <name> [none]
# On a detached checkout of that head: lays my trial span file and the third plan over it, gives his tool a stand-in for the stop helper if it has none,
# lays the three takes, copies the third to out/t9/<name>/take.json, runs tests and the speed check, and puts the tree back as it was.
cd /home/user/workspace/film
h=$1; d=out/t9/$2; J=out/t9/lay
mkdir -p $d
git checkout -q --detach $h || exit 1
back() { git checkout -q -- pipeline/change002/pinball-take-span5.mjs pipeline/change002/pinball-take.mjs src/scenes/pinball/take-hammer.json src/scenes/pinball/take.json src/scenes/pinball/take-hammer-sling.json; git checkout -q -- tests/b-pinball-span5-sling.test.ts; rm -f tests/b-pinball-span5-backhand.test.ts src/scenes/pinball/take-plan-span5-backhand.json src/scenes/pinball/take-hammer-backhand.json; git status --short | grep -v '^??' ; git checkout -q wip/pin_take_5; git status -sb | head -2; }
trap back EXIT
cp $J/pinball-take-span5.mjs pipeline/change002/pinball-take-span5.mjs
cp $J/take-plan-span5-backhand.json src/scenes/pinball/take-plan-span5-backhand.json
cp $J/b-pinball-span5-backhand.test.ts tests/b-pinball-span5-backhand.test.ts
cp $J/b-pinball-span5-sling.test.ts tests/b-pinball-span5-sling.test.ts
if [ -z "$FAST" ]; then node pipeline/change002/pinball-take.mjs > $d/gen-old.log 2>&1 || exit 1; fi
[ -z "$FAST" ] && echo "the first take: $(md5sum < src/scenes/pinball/take.json | cut -c1-32)"
if [ -z "$FAST" ]; then node pipeline/change002/pinball-take.mjs hammer sling > $d/gen-sling.log 2>&1 || exit 1; fi
[ -z "$FAST" ] && echo "the sling take: $(md5sum < src/scenes/pinball/take-hammer-sling.json | cut -c1-32)"
if ! grep -q "stop" <(grep -n "const s5 = span5" pipeline/change002/pinball-take.mjs); then python3 -I - <<'P'
p='/home/user/workspace/film/pipeline/change002/pinball-take.mjs'
s=open(p).read()
a="const names = []\n"
assert s.count(a)==1
s=s.replace(a,"const stopAt = (t, frames) => { const n = frame(t); clock.push({ n, t, r0: 0, r1: 0, len: 0 }, { n: n + frames, t, r0: 1, r1: 1, len: 0 }) }\n"+a)
a="  let c = clock[0]\n  for (const x of clock) if (x.t <= t + 1e-9) c = x\n"
assert s.count(a)==1
s=s.replace(a,"  const z = clock.find((x) => x.r1 === 0 && Math.abs(x.t - t) < 1e-9)\n  if (z) return z.n\n"+a)
a="root1, f3 }, {"
assert s.count(a)==1
s=s.replace(a,"root1, f3, stop: stopAt }, {")
open(p,'w').write(s)
P
echo "(stand-in stop helper laid into his tool for this run)"; fi
node pipeline/change002/pinball-take.mjs hammer backhand > $d/gen.log 2>&1 || { tail -5 $d/gen.log | cut -c1-900; exit 1; }
cp src/scenes/pinball/take-hammer-backhand.json $d/take.json
cp src/scenes/pinball/take-plan-hammer.json $d/plan.json
md5sum $d/take.json
grep "BACKHAND\|THE SLING" $d/gen.log | cut -c1-900
tail -1 $d/gen.log | cut -c1-80
[ "$3" = none ] && exit 0
echo "-- tests, the take's reader on the take as the head has it:"
NO_COLOR=1 timeout 280 node_modules/.bin/vitest run tests/b-pinball-span5.test.ts tests/b-pinball-span5-sling.test.ts tests/b-pinball-span5-backhand.test.ts 2>&1 | grep -E "^ (✓|❯|×)|×|↓|AssertionError|Error:|Tests |Test Files " | cut -c1-260 | head -30
echo "-- tests, the take's reader on the new lay:"
TESTS8=${3:-tests/b-pinball-span5*.test.ts} TAKE8=/home/user/workspace/film/$d NO_COLOR=1 timeout 280 node_modules/.bin/vitest run --config out/t8/vitest.join.mts 2>&1 | grep -E "^ (✓|❯|×)|×|↓|AssertionError|Error:|Tests |Test Files " | cut -c1-260 | head -40
sed "s#out/t8/jr1#$d#g" out/t8/jr1/law.mjs > $d/law.mjs
node $d/law.mjs 2>&1 | grep -v "^causes" | tail -6 | cut -c1-300
