#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
run() { node $F --event drain --frames $2 --format preview --crop 960,540 --shrink 0.49 --columns 2 --keep --name $1 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"; }
echo NEW; run roofnew 7024,7026,6720,6740
echo OFF
python3 - <<'PY'
p='src/pages/step3/pinfx.ts'; s=open(p).read(); a="  if (!track || track.length < 3) return\n  const coal = BLACKOUT.coal * darkAt(time)\n"; assert s.count(a)==1
open(p,'w').write(s.replace(a, "  if (time > -1) return\n"+a))
PY
run ringoff 6804,6846; git checkout -- src/pages/step3/pinfx.ts
echo OLD
git stash -q && run roofold 7024,7026,6720,6740; git stash pop -q; echo "pop EXIT $?"
git status --short
echo DONE
