#!/bin/bash
# tipdraw.sh: the Builder's like-for-like draw (his word of 2:13 AM MT Dec 3): tonight's version a4eee659 with settings file ee6472c2, ONE session, film frame 0 first (not kept),
# played 12726 and 12730 (the self-check against the rehearsal pictures /tmp/slice-12196/frames), then every fourth frame 12732 to 12960 plus 12762 and 12894. Run from /tmp/feet.
O=/tmp/slice-tip-12726; WANT=a4eee6590e398c6426493b014bd04b0af1cc4b79
[ "$(git rev-parse HEAD)" = "$WANT" ] || { echo "STOP: head is not $WANT"; exit 2; }
[ "$(git status --porcelain --untracked-files=no)" = " M src/film-order.json" ] || { echo "STOP: tracked files differ: $(git status --porcelain --untracked-files=no)"; exit 2; }
[ "$(md5sum src/film-order.json | cut -c1-32)" = "ee6472c2279e5242b0dcd13535a9f70f" ] || { echo "STOP: settings file is not ee6472c2"; exit 2; }
[ -e out/work/simcache ] && { echo "STOP: out/work/simcache is present"; exit 2; }
FREE=$(df -BM --output=avail /tmp | tail -1 | tr -d ' M'); [ "$FREE" -ge 1100 ] || { echo "STOP: only ${FREE}M free"; exit 2; }
LIST=$( (echo 12726; echo 12730; seq 12732 4 12960; echo 12762; echo 12894) | sort -n | uniq | tr '\n' ' ')
rm -rf $O; mkdir -p $O/frames
echo "START $(date -u +%H:%M:%SZ) tip draw, $(echo $LIST | wc -w) pictures, head $WANT settings ee6472c2 free ${FREE}M" | tee $O/start.txt
nice -n 19 node /tmp/slice4list.mjs $O/frames 0 $LIST > $O/draw.log 2>&1 &
PID=$!; CHK=0
while kill -0 $PID 2>/dev/null; do
  sleep 5
  if [ $CHK = 0 ] && [ -s $O/frames/f-12730.png ]; then
    CHK=1; R=$(nice -n 19 python3 - <<'PY'
import numpy as np
from PIL import Image
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
o=[]
for n in (12726,12730):
    dd=np.abs(L('/tmp/slice-tip-12726/frames/f-%05d.png'%n)-L('/tmp/slice-12196/frames/f-%05d.png'%n)).max(axis=2); o.append('%d: %d px differ (largest %d)'%(n,(dd>0).sum(),dd.max()))
print('SELF-CHECK '+' | '.join(o)+(' | PASS' if all(' 0 px' in x for x in o) else ' | FAIL'))
PY
)
    echo "$(date -u +%H:%M:%SZ) $R" | tee $O/selfcheck.txt
    case "$R" in *PASS*) ;; *) kill $PID; pkill -P $PID; echo "STOPPED $(date -u +%H:%M:%SZ): the self-check is not 0 px" | tee $O/done.txt; exit 3;; esac
  fi
  FREE=$(df -BM --output=avail /tmp | tail -1 | tr -d ' M')
  if [ "$FREE" -lt 920 ] || [ -e /tmp/STOP-tipdraw ]; then kill $PID; pkill -P $PID; echo "STOPPED $(date -u +%H:%M:%SZ): free ${FREE}M or the stop file" | tee $O/done.txt; exit 4; fi
done
wait $PID; X=$?
echo "DONE $(date -u +%H:%M:%SZ) tip draw | pictures $(ls $O/frames | grep -c 'png$') of $(echo $LIST | wc -w) | DRAW EXIT $X | fail lines $(grep -c 'FAILED\|GIVEN' $O/draw.log) | $(cat $O/selfcheck.txt 2>/dev/null) | $(grep -m1 '^pre:' $O/draw.log)" | tee $O/done.txt
