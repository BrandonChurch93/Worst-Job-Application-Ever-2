#!/bin/bash
# usage: try.sh NAME "foot key" "mouth key" FROM TO
cd /home/user/workspace/wjae
python3 - "$2" "$3" <<'P'
import sys,re
p='src/scenes/pinball/kit/lens/views.ts'; s=open(p).read()
s2=re.sub(r"foot: \[[^\]]*\] as V3, mouth: \[[^\]]*\] as V3,", "foot: [%s] as V3, mouth: [%s] as V3,"%(sys.argv[1],sys.argv[2]), s, count=1)
assert s2!=s or True
open(p,'w').write(s2)
P
grep -n "foot: \[" src/scenes/pinball/kit/lens/views.ts | cut -c1-200
rm -rf /tmp/t_$1; (set -m; node tools/scene-frames.mjs --scene pinball --from $4 --to $5 --step 1 --out /tmp/t_$1 --film > /tmp/t_$1.log 2>&1 &); sleep 2
until [ -f /tmp/t_$1/span.mp4 ] || ! pgrep -f scene-frames.mjs >/dev/null; do sleep 3; done
git checkout -q src/film-order.json
python3 /tmp/tiles.py /tmp/t_$1 /tmp/t_$1.jpg 3 640 $(seq $4 $5)
