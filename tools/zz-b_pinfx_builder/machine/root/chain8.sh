#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
FR=6922,6923,6924,6925,6926,6927,6928
run() { node $F --event flipper-save --frames $FR --format hd --crop 1920,1080 --shrink 0.1 --columns 7 --keep --name $1 2>&1 | tail -1 | cut -c1-140; echo "EXIT ${PIPESTATUS[0]}"; }
echo BOTH; run burst-both
echo MINE
python3 - <<'PY'
p='src/table/real/lights/fx.ts'; s=open(p).read(); a="    const burst = loot === BURST.loot\n"; assert s.count(a)==1
open(p,'w').write(s.replace(a, a+"    if (burst) continue\n"))
PY
run burst-mine; git checkout -- src/table/real/lights/fx.ts
echo ITS
python3 - <<'PY'
p='src/pages/step3/pinfx.ts'; s=open(p).read(); a="  for (const w of WORKED) {\n"; assert s.count(a)==1
open(p,'w').write(s.replace(a, a+"    if (w[6]) continue\n"))
PY
run burst-its; git checkout -- src/pages/step3/pinfx.ts
git status --short
echo DONE
