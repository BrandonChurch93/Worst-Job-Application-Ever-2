#!/bin/bash
# scratch: bash out/t6/pipe.sh <dir> '<span5 plan overrides json>'  -> the take with the pipe of T106 in <dir>
d=$1
node out/t6/mk.mjs $d > /dev/null || exit 1
python3 -I - "$d" "$2" <<'PY'
import json,sys
d,over=sys.argv[1],json.loads(sys.argv[2])
p=json.load(open('src/scenes/pinball/take-plan-span5.json'))
for k,v in over.items(): p[k]={'v':v,'what':'scratch'}
json.dump(p,open(d+'/plan5.json','w'),indent=1)
PY
sed -i "s#from '/home/user/workspace/film/pipeline/change002/pinball-take-span5.mjs'#from '/home/user/workspace/film/out/t6/span5-pipe.mjs'#" $d/gen.mjs
grep -c "span5-pipe.mjs" $d/gen.mjs > /dev/null || { echo "span5 not redirected"; exit 1; }
SPAN5_PLAN=$d/plan5.json node $d/gen.mjs > $d/gen.log 2>&1; echo "gen exit $?"
