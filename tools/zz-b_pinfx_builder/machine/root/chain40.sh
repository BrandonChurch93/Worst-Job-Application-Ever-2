#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
L=src/table/real/lights/pinfx.ts
cp $L /home/user/workspace/pinfx-lights.keep40.ts
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
ex() { python3 - "$1" "$2" <<'PY'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read(); a=sys.argv[1]; assert a in s, a
s=s.replace(a,sys.argv[2],1); open(p,'w').write(s)
PY
}
ex "  air(group, z, ctx)
  let f = floors.get(group)" "  let f = floors.get(group)"
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expE
cp /home/user/workspace/pinfx-lights.keep40.ts $L
echo STEP1
ex "  if (marks.length === 0 && pools.length === 0 && !trail) {" "  if (marks.length >= 0) {"
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expF
cp /home/user/workspace/pinfx-lights.keep40.ts $L
echo STEP2
ex "  roofs(group, z, ctx)
  const pools = fire(group, z, ctx)" "  const pools = fire(group, z, ctx)
  const fm = made.get(group); if (fm) fm.mesh.visible = false"
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expG
cp /home/user/workspace/pinfx-lights.keep40.ts $L
git status --short | head -4
echo DONE
