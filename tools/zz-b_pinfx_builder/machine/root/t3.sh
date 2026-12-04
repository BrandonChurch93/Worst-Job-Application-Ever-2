#!/bin/bash
cd /home/user/workspace/pin741
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6910,6914,6915,6916 --format preview --crop 960,540 --shrink 0.5 --columns 4 --keep --name t3on > /home/user/workspace/t3on.log 2>&1; echo "on EXIT $?"
cp src/pages/step3/index.ts /home/user/workspace/index.keep117.ts
python3 - <<'P'
p='src/pages/step3/index.ts'; s=open(p).read()
a="if (s.mode === 'film') s.pfx = pinfxStep("; b="if (s.mode === 'film') pinfxShapes("
assert s.count(a)==1 and s.count(b)==1
open(p,'w').write(s.replace(a,"if (false as boolean) s.pfx = pinfxStep(").replace(b,"if (false as boolean) pinfxShapes("))
P
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6910,6914,6915,6916 --format preview --crop 960,540 --shrink 0.5 --columns 4 --keep --name t3off > /home/user/workspace/t3off.log 2>&1; echo "off EXIT $?"
git checkout -q -- src/pages/step3/index.ts; git status --short
