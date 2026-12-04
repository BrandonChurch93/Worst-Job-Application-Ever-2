#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
L=src/table/real/lights/pinfx.ts
cp $L /home/user/workspace/pinfx-lights.keep39.ts
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
ex() { python3 - "$1" "$2" <<'PY'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read(); a=sys.argv[1]; assert a in s, a
s=s.replace(a,sys.argv[2],1); open(p,'w').write(s)
PY
}
ex "    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL" "    if (time < -1) put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL"
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expC
cp /home/user/workspace/pinfx-lights.keep39.ts $L
echo STEP1
ex "      put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0" "      if (time < -1) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0"
ex "        ctx.light({ x: h.x + ex * off" "        if (time < -1) ctx.light({ x: h.x + ex * off"
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expD
cp /home/user/workspace/pinfx-lights.keep39.ts $L
echo STEP2
r --event riot-blackout --frames 6846,6830 --format preview --crop 960,540 --shrink 0.5 --columns 2 --keep --name town22
git status --short | head -4
echo DONE
