#!/bin/bash
# scratch: tools/zz-pin_take_5/t12/find.sh <the builder's head> <name of the rows file> ; the grid is read from the word FIND (json)
cd /home/user/workspace/film
h=$1; d=out/t12
mkdir -p $d
cp tools/zz-pin_take_5/t12/find.mjs tools/zz-pin_take_5/t12/patch2.py $d/ || exit 1
[ -n "$(git status --short | grep -v '^??')" ] && { echo "the tree is not clean"; exit 1; }
git checkout -q --detach $h || exit 1
back() { rm -f pipeline/change002/zz-take2.mjs pipeline/change002/zz-round2.mjs; git checkout -q -- . ; git checkout -q wip/pin_take_5; git status -sb | head -2; }
trap back EXIT
python3 -I $d/patch2.py || exit 1
FINDOUT=/home/user/workspace/film/$d/$2.json node pipeline/change002/zz-take2.mjs round pipe > $d/$2.log 2>&1
grep -A60 "^FIND" $d/$2.log | cut -c1-600 | head -70; tail -3 $d/$2.log | cut -c1-600
