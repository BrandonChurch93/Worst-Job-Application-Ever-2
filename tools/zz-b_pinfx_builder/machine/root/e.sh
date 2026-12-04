#!/bin/bash
cd /home/user/workspace/pin741
d() { node pipeline/change002/pinfx-frames.mjs --event drain --frames 6913 --format hd --crop 1920,1080 --shrink 0.25 --columns 1 --keep --name $1 > /home/user/workspace/$1.log 2>&1; echo "$1 done"; }
# E1: no burst flash
python3 - <<'P'
p='src/table/pinfx.ts'; s=open(p).read(); a="  level: [1.15, 0.8],"; assert s.count(a)==1; open(p,'w').write(s.replace(a,"  level: [0, 0],"))
P
d e1
# E2: + no corona
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read(); a="      put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0,"; assert s.count(a)==1; open(p,'w').write(s.replace(a,"      if (false as boolean) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0,"))
P
d e2
# E3: + no heat
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read(); a="    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL * (1 + 0.4 * burst)"; assert s.count(a)==1; open(p,'w').write(s.replace(a,"    if (false as boolean) put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL * (1 + 0.4 * burst)"))
P
d e3
cp /home/user/workspace/pinfx.keep117.ts src/table/pinfx.ts; cp /home/user/workspace/lights.keep117.ts src/table/real/lights/pinfx.ts
