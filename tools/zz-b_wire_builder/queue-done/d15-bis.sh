L=/tmp/r10/j18.log
G="git -C /tmp/dr"
B=/tmp/r10/bis2.log
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/d2 || exit 1
mapfile -t C < /tmp/fl/bis2-list.txt
S=/tmp/d2-aside-$(date -u +%H%M%S); mkdir -p $S /tmp/fl/bis2
for d in src tools content config cut index.html package.json tsconfig.json; do [ -e $d ] && mv $d $S/; done
count() { python3 - "$1" <<'PY'
import sys
from PIL import Image
import numpy as np
a=np.asarray(Image.open('/tmp/fl/sub-cb/f010106.png').convert('RGB')).astype(int)
b=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
d=np.abs(a-b).max(axis=2)
box=d[330:400,480:700]
pts=sum(1 for (x,y) in [(568,359),(570,360),(602,370)] if d[y,x]>=8)
print(pts, int((box>0).sum()), int((box>=8).sum()), int((d>0).sum()))
PY
}
lo=-1; hi=131; bad=0
while [ $((hi-lo)) -gt 1 ]; do
  mid=$(((lo+hi)/2)); c=${C[$mid]}
  rm -rf src tools content config cut index.html package.json tsconfig.json
  $G archive $c src tools content config cut index.html package.json tsconfig.json | tar -x -C /tmp/d2
  out=/tmp/fl/bis2/$mid-${c:0:8}
  node scratch-frames.mjs --frames 10106 --out $out --format preview --tier draft > $out.log 2>&1; rc=$?
  if [ $rc -ne 0 ] || [ ! -f $out/f010106.png ]; then echo "DRAW FAILED index $mid ${c:0:8} rc $rc $(date -u)" >> $B; bad=1; break; fi
  set -- $(count $out/f010106.png)
  echo "index $mid ${c:0:8}: spark points differing from cb by 8+: $1 of 3; button box px differing $2 (by 8+ $3); whole picture px differing $4; $(date -u)" >> $B
  if [ "$1" -ge 2 ]; then hi=$mid; else lo=$mid; fi
done
[ $bad = 0 ] && echo "RESULT first commit with the sparks: index $hi ${C[$hi]} ; last without: index $lo ${C[$lo]:-cb4be3a6}" >> $B
rm -rf src tools content config cut index.html package.json tsconfig.json
for d in src tools content config cut index.html package.json tsconfig.json; do [ -e $S/$d ] && mv $S/$d ./; done
rmdir $S 2>/dev/null
echo "EXIT bisect-submit-sparks(film frame 10106, each commit's own switches, scratch tree /tmp/d2, draft) $bad $(date -u)" >> $L
