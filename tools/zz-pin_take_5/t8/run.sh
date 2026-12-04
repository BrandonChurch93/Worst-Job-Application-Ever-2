#!/bin/bash
# scratch runner: out/t8/run.sh <name> '<plan5 overrides json>'
set -e
cd /home/user/workspace/film
d=out/t8/$1
mkdir -p $d
python3 -I - "$d" "$2" <<'P'
import json,sys
root='/home/user/workspace/film/'
pl=json.load(open(root+"out/t8/plan5.json"))
for k,v in json.loads(sys.argv[2] or '{}').items():
    pl[k]={'v':v,'what':'scratch'} if k not in pl else {**pl[k],'v':v}
json.dump(pl,open(root+sys.argv[1]+'/plan5.json','w'),indent=1)
P
git checkout -q --detach 8996abc2f8e3a9c9c6a35907a6c170ad4a22c8b1
trap 'git checkout -q wip/pin_take_5' EXIT
node out/t6/mk.mjs $d out/t7/gen694.mjs '{}' >/dev/null
sed -i "s#from '/home/user/workspace/film/pipeline/change002/pinball-take-span5.mjs'#from '/home/user/workspace/film/out/t8/span5.mjs'#" $d/gen.mjs
grep -c "out/t8/span5.mjs" $d/gen.mjs >/dev/null
PLAN5=/home/user/workspace/film/$d/plan5.json node $d/gen.mjs > $d/gen.log 2>&1 || { tail -5 $d/gen.log | cut -c1-600; exit 1; }
grep -n "SLING\|the way out\|the pipe:" $d/gen.log | cut -c1-1500
md5sum $d/take.json
