#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
L=src/table/real/lights/pinfx.ts
cp $L /home/user/workspace/pinfx-lights.keep49.ts
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
python3 - <<'PY'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
a="    } else if (s.id.startsWith('pinfx.bolt.')) {"; assert a in s
s=s.replace(a,"    } else if (s.id.startsWith('pinfx.bolt.') && time < -1) {",1); open(p,'w').write(s)
PY
r --event inbox-take --frames 6136,6141,6162 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name stormoff
cp /home/user/workspace/pinfx-lights.keep49.ts $L
git status --short | head -3
echo DONE
