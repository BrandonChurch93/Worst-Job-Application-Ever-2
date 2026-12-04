#!/bin/bash
# scratch: tools/zz-pin_take_5/t11/lay.sh <the builder's head> [lay=turns] [win=save]
# On a detached checkout of that head it makes the patched tool and plan (patch.py), lays the take with the way back to the start into
# out/t11/take.json, and puts the tree back. Nothing of it stays in the tree.
cd /home/user/workspace/film
h=$1; lay=${2:-turns}; win=${3:-save}; d=out/t11
mkdir -p $d
cp tools/zz-pin_take_5/t11/back.mjs tools/zz-pin_take_5/t11/patch.py tools/zz-pin_take_5/t11/back-plan.json tools/zz-pin_take_5/t11/back-stops.json $d/ || exit 1
[ -n "$(git status --short | grep -v '^??')" ] && { echo "the tree is not clean"; exit 1; }
git checkout -q --detach $h || exit 1
back() { rm -f pipeline/change002/zz-back-take.mjs src/scenes/pinball/take-plan-${lay}back.json src/scenes/pinball/take-${lay}back-$win.json; git checkout -q -- . ; git checkout -q wip/pin_take_5; git status -sb | head -3; }
trap back EXIT
python3 -I $d/patch.py $lay || exit 1
node pipeline/change002/zz-back-take.mjs ${lay}back $win > $d/gen.log 2>&1 || { tail -5 $d/gen.log | cut -c1-900; exit 1; }
cp src/scenes/pinball/take-${lay}back-$win.json $d/take.json
# the proof: the patched tool with the plan as it stands, no way back in it, against the take as the head holds it
git show $h:src/scenes/pinball/take-$lay-$win.json > $d/base.json
node pipeline/change002/zz-back-take.mjs $lay $win > $d/gen0.log 2>&1 && echo "without the way back: $(md5sum < src/scenes/pinball/take-$lay-$win.json | cut -c1-32) the head's: $(md5sum < $d/base.json | cut -c1-32) $(cmp -s src/scenes/pinball/take-$lay-$win.json $d/base.json && echo SAME || echo DIFFERENT)"
cp src/scenes/pinball/take-plan-${lay}back.json $d/plan.json
md5sum $d/take.json
grep "BACK TO START" $d/gen.log | cut -c1-1500
