#!/bin/bash
# pC = the body of the slow run tested for depth at the lens itself (before everything): is the straight cut a depth cut?
cd /home/user/workspace/d15; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/l.d17q.ts
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="  gl_Position.z = nearer.z / nearer.w * gl_Position.w;\n"; assert s.count(old)==1
open(p,'w').write(s.replace(old,old+"  gl_Position.z = mix(gl_Position.z, -0.999 * gl_Position.w, step(17.5, aP.w));\n"))
P
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6618 --name pC >../d17q.out 2>&1; echo "pC $? $(date -u +%H:%M:%SZ)"
cp ../tmp/l.d17q.ts $L; md5sum $L | cut -c1-8; echo "DONE 0"
