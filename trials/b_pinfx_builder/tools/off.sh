#!/bin/bash
cd /home/user/workspace/pin741
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6560,6566,6572,6578,6584,6590,6596,6602 --format preview --columns 4 --keep --name sp >/dev/null 2>&1
echo "sp done"
python3 - <<'PY'
p='/home/user/workspace/pin741/src/pages/step3/index.ts'
s=open(p).read()
a="if (s.mode === 'film') s.pfx = pinfxStep("; b="if (s.mode === 'film') pinfxShapes("
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,"if (false as boolean) s.pfx = pinfxStep(").replace(b,"if (false as boolean) pinfxShapes(")
open(p,'w').write(s)
PY
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6548,6910 --format hd --columns 2 --keep --name off >/dev/null 2>&1
git checkout -q -- src/pages/step3/index.ts
git status --short
echo "off done"
