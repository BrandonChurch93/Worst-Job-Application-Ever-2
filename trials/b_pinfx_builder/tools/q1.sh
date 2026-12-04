#!/bin/bash
# stand: what the bars on 6918 are, and on which frames the white disc of 6910 stands (draft, clean)
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.q1.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep"
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n    b!.at.set([x, y, zz], n * 3)"
assert s.count(old)==1
open(p,'w').write(s.replace(old,"    if (n >= MOST) return\n    if (kind === 2) return\n    b!.at.set([x, y, zz], n * 3)"))
P
$D --frames 6918 --name q_noemb >/dev/null 2>&1; echo "noemb $(date -u +%H:%M:%SZ)"
cp ../tmp/lights.q1.ts $L
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="  b.mesh.visible = n > 0"; i=s.index(old); s=s[:i]+"  b.mesh.visible = false"+s[i+len(old):]
open(p,'w').write(s)
P
$D --frames 6918 --name q_noair >/dev/null 2>&1; echo "noair $(date -u +%H:%M:%SZ)"
cp ../tmp/lights.q1.ts $L
$D --frames 6909,6910,6911,6912 --name q_on >/dev/null 2>&1; echo "on $(date -u +%H:%M:%SZ)"
sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
$D --frames 6909,6910,6911,6912 --name q_off >/dev/null 2>&1; echo "off $(date -u +%H:%M:%SZ)"
cp ../tmp/lights.q1.ts $L; echo "DONE 0"
