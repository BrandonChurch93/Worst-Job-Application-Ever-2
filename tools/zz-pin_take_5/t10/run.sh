#!/bin/bash
# scratch: out/t10/run.sh <the builder's head> <name> [lay] [none]
# On a detached checkout of that head: lays my span file, the bout's file and plan over it, lays the old takes and the bout's take, copies the bout's
# take to out/t10/<name>/take.json, runs tests and the speed check, and puts the tree back as it was.
cd /home/user/workspace/film
h=$1; d=out/t10/$2; J=out/t10/lay; lay=${3:-lane}; win=${WIN:-save}
mkdir -p $d $J
cp pipeline/change002/pinball-take-span5.mjs pipeline/change002/pinball-take-bout.mjs src/scenes/pinball/take-plan-span5-bout.json src/scenes/pinball/take-plan-span5-save.json $J/ || exit 1
rm -f $J/take-plan-span5-pipe.json $J/b-pinball-pipe.test.ts; [ -f src/scenes/pinball/take-plan-span5-pipe.json ] && cp src/scenes/pinball/take-plan-span5-pipe.json tests/b-pinball-pipe.test.ts $J/
cp tests/b-pinball-bout.test.ts $J/; [ -f tests/b-pinball-save.test.ts ] && cp tests/b-pinball-save.test.ts $J/
git checkout -q -- pipeline/change002/pinball-take-span5.mjs pipeline/change002/pinball-take-bout.mjs tests/b-pinball-bout.test.ts; rm -f src/scenes/pinball/take-plan-span5-save.json tests/b-pinball-save.test.ts src/scenes/pinball/take-plan-span5-pipe.json tests/b-pinball-pipe.test.ts
git checkout -q --detach $h || exit 1
back() { git checkout -q -- . ; git clean -fdq -- pipeline/change002 src/scenes/pinball tests; git status --short | grep -v '^??' ; git checkout -q wip/pin_take_5; cp $J/pinball-take-span5.mjs $J/pinball-take-bout.mjs pipeline/change002/; cp $J/take-plan-span5-save.json src/scenes/pinball/; cp $J/b-pinball-bout.test.ts tests/; [ -f $J/b-pinball-save.test.ts ] && cp $J/b-pinball-save.test.ts tests/; [ -f $J/take-plan-span5-pipe.json ] && cp $J/take-plan-span5-pipe.json src/scenes/pinball/ && cp $J/b-pinball-pipe.test.ts tests/; git status -sb | head -6; }
trap back EXIT
cp $J/pinball-take-span5.mjs $J/pinball-take-bout.mjs pipeline/change002/
cp $J/take-plan-span5-bout.json $J/take-plan-span5-save.json src/scenes/pinball/
cp $J/b-pinball-bout.test.ts tests/; [ -f $J/b-pinball-save.test.ts ] && cp $J/b-pinball-save.test.ts tests/
[ -f $J/take-plan-span5-pipe.json ] && cp $J/take-plan-span5-pipe.json src/scenes/pinball/ && cp $J/b-pinball-pipe.test.ts tests/
if [ -z "$FAST" ]; then
  for w in "" "hammer sling" "hammer backhand" "stops backhand" "throw backhand" "lane backhand" "lane bout" "stops bout" "buzz backhand" "buzz bout" "sill backhand" "sill bout" "turns backhand" "turns bout" "turns save"; do node pipeline/change002/pinball-take.mjs $w > $d/gen-old.log 2>&1 || { tail -3 $d/gen-old.log | cut -c1-600; exit 1; }; done
  echo "old takes after my files: $(git status --short src/scenes/pinball | grep -v '^??' | wc -l) changed (0 = bit for bit)"; md5sum src/scenes/pinball/take-lane-backhand.json src/scenes/pinball/take-lane-bout.json src/scenes/pinball/take-stops-bout.json | cut -c1-80
fi
node pipeline/change002/pinball-take.mjs $lay $win > $d/gen.log 2>&1 || { tail -5 $d/gen.log | cut -c1-900; exit 1; }
cp src/scenes/pinball/take-$lay-$win.json $d/take.json
cp src/scenes/pinball/take-plan-$lay.json $d/plan.json
md5sum $d/take.json
grep "THE SLING\|THE SAVE" $d/gen.log | cut -c1-900
tail -1 $d/gen.log | cut -c1-80
python3 -I - $d/take.json <<'P'
import json,sys
t=json.load(open(sys.argv[1]))
ns=[x for x in t['names'] if x['name'].split('.')[0] in('hqStrike','doorFling','slingBack','doorCatch','doorSling','drainIn','windowFirst','windowsRoof','pipeIn','s05','out','doorHurl','saveBat','flipperWake','flipperDead') or x['name'] in('click3',) or x['name'].startswith('pipeTurn')]
print(' '.join(f"{x['name']} {x['n']}" for x in ns))
print('last name', t['names'][-1]['name'], t['names'][-1]['n'], 'frames', t.get('frames'))
P
[ "$4" = none ] && exit 0
if [ -f tests/b-pinball-bout.test.ts ]; then NO_COLOR=1 timeout 280 node_modules/.bin/vitest run $(ls tests/b-pinball-save.test.ts tests/b-pinball-pipe.test.ts 2>/dev/null) tests/b-pinball-bout.test.ts tests/b-pinball-span5-backhand.test.ts tests/b-pinball-span5-sling.test.ts tests/b-pinball-span5.test.ts 2>&1 | grep -E "^ (✓|❯|×)|×|↓|AssertionError|Error:|Tests |Test Files " | cut -c1-260 | head -30; fi
sed "s#out/t8/jr1#$d#g" out/t8/jr1/law.mjs > $d/law.mjs
node $d/law.mjs 2>&1 | grep -v "^causes" | tail -8 | cut -c1-300
