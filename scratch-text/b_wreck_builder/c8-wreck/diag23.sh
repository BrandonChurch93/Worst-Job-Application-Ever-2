#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck-wt
while ! grep -q "^frame 10106" ../wreck/s23c.log; do sleep 3; done
python3 - <<'PY'
p='src/arena/wounds/index.ts'; s=open(p).read(); a="    root.visible = on\n    if (!on) return\n"; assert s.count(a)==1; open(p,'w').write(s.replace(a,a+"    if (filmFrameNow() === 10370) root.visible = false // DIAG23\n"))
p='src/arena/finish.ts'; s=open(p).read(); a="    smoke.visible = nSmoke > 0\n"; assert s.count(a)==1; open(p,'w').write(s.replace(a,a+"    if (filmFrameNow() === 10101) smoke.visible = false // DIAG23\n"))
PY
node ../wreck/frames.mjs --out ../wreck/s23/d --frames 10100,10101,10370,10371 > ../wreck/s23d.log 2>&1 &
while ! grep -q "^frame 10100" ../wreck/s23d.log; do sleep 3; done
python3 - <<'PY'
for p in ['src/arena/wounds/index.ts','src/arena/finish.ts']:
    s=open(p).read(); L=[l for l in s.split('\n') if 'DIAG23' not in l]; assert len(L)==len(s.split('\n'))-1; open(p,'w').write('\n'.join(L))
PY
wait
echo "END $(date -u +%T)" >> ../wreck/s23d.log
