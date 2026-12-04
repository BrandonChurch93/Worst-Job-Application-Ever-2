#!/bin/bash
# d15 lens, trial 6636: what the grey streak is (draft, d15 tree)
cd /home/user/workspace/d15; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.d15.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep"
$D --frames 6600,6610,6628,6636 --name s_on >../d15a.out 2>&1; echo "on $? $(date -u +%H:%M:%SZ)"
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="  b.mesh.visible = n > 0"; i=s.index(old); j=s.index(old,i+5); s=s[:j]+"  b.mesh.visible = false"+s[j+len(old):]
open(p,'w').write(s)
P
$D --frames 6636 --name s_noroof >>../d15a.out 2>&1; echo "noroof $? $(date -u +%H:%M:%SZ)"
cp ../tmp/lights.d15.ts $L
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n"
assert s.count(old)==1
open(p,'w').write(s.replace(old,old+"    if (kind === 0) return\n"))
P
$D --frames 6636 --name s_nosmoke >>../d15a.out 2>&1; echo "nosmoke $? $(date -u +%H:%M:%SZ)"
cp ../tmp/lights.d15.ts $L; echo "DONE 0"
