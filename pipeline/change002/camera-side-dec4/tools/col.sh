cd /home/user/workspace/wja
for v in wreck pillars finish; do
  cp /tmp/k1/arena-index.keep.ts src/arena/index.ts
  python3 - $v <<'P'
import sys
v=sys.argv[1]; p='src/arena/index.ts'; s=open(p).read()
old="    const faded = o.fade?.() ?? null\n"; assert s.count(old)==1
s=s.replace(old, old+"    %s.object.visible = false\n" % v); open(p,'w').write(s)
P
  rm -rf /tmp/k1/col_$v; mkdir -p /tmp/k1/col_$v
  node pipeline/change002/camera-frames.mjs --frames 9846 --out /tmp/k1/col_$v --tier draft 2>&1 | tail -1; echo "COL $v EXIT ${PIPESTATUS[0]}"
done
cp /tmp/k1/arena-index.keep.ts src/arena/index.ts
git status --short | grep -v '^??'
date -u +%H:%M:%SZ; echo CHAIN DONE
