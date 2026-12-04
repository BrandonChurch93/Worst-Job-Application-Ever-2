#!/bin/bash
cd /tmp/d2
mapfile -t L < /tmp/fl/bis-list.txt
lo=-1; hi=15
log=/tmp/fl/bisect.log
torn(){ python3 - "$1" <<'PY'
import sys
from PIL import Image
import numpy as np
a=np.asarray(Image.open('/tmp/fl/walk-tip/f010250.png').convert('RGB')).astype(int)
b=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
d=np.abs(a-b).max(axis=2)[60:121,545:781]
print(int((d>8).sum()))
PY
}
while [ $((hi-lo)) -gt 1 ]; do
  mid=$(((lo+hi)/2)); c=${L[$mid]}
  rm -rf /tmp/d2/src; git -C /tmp/dr archive $c src | tar -x -C /tmp/d2
  out=/tmp/fl/bis/$mid-${c:0:8}
  node scratch-frames.mjs --frames 10250 --out $out --format preview --tier draft > $out.log 2>&1; rc=$?
  if [ $rc -ne 0 ]; then echo "DRAW FAILED $mid ${c:0:8} rc $rc $(date -u)" >> $log; break; fi
  n=$(torn $out/f010250.png)
  echo "$mid ${c:0:8} words-area px differing from tip by over 8 levels: $n $(date -u)" >> $log
  if [ "$n" -lt 400 ]; then hi=$mid; else lo=$mid; fi
done
echo "RESULT first torn index $hi ${L[$hi]} ; last clean index $lo ${L[$lo]:-cb4be3a6}" >> $log
rm -rf /tmp/d2/src; cp -a /tmp/dr/src /tmp/d2/src
echo "EXIT bisect 0 $(date -u)" >> $log
