#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck-wt
node ../wreck/frames.mjs --out ../wreck/s22/on --frames 9850,10106,10200,10370 > ../wreck/s22-on.log 2>&1
python3 - <<'PY'
p='src/arena/wounds/index.ts'; s=open(p).read(); a="    root.visible = on\n    if (!on) return\n"; assert s.count(a)==1; open(p,'w').write(s.replace(a,a+"    root.visible = false // DIAG22\n"))
PY
node ../wreck/frames.mjs --out ../wreck/s22/off --frames 9850,10106,10200,10370 > ../wreck/s22-off.log 2>&1
python3 - <<'PY'
p='src/arena/wounds/index.ts'; s=open(p).read(); a="    root.visible = false // DIAG22\n"; assert s.count(a)==1; open(p,'w').write(s.replace(a,""))
PY
echo "END $(date -u +%T)" >> ../wreck/s22-off.log
