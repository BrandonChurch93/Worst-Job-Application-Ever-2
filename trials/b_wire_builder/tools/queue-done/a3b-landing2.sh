L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=7380374e; OLD=ccd38349
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
[ "$($G rev-parse $TIP:src/app.ts)" = "$(git hash-object src/app.ts)" ] && [ "$($G rev-parse $TIP:src/boss/fight/choreo.ts)" = "$(git hash-object src/boss/fight/choreo.ts)" ] || { echo "EXIT landing2-tree-not-$TIP 1 $(date -u)" >> $L; exit 1; }
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-map.mjs --from 9056 --to 9070 > /tmp/r10/landing2-map.txt 2>&1; echo "EXIT landing2-map($TIP,seven-and-wait) $? $(date -u)" >> $L
FR=8662,8663,8664,8665,8666,8667,8668,8669,8670,8671,8672,8673,8674,8675,8676,8677,8678,8679,8680
N=$(echo "$FR" | tr ',' '\n' | grep -c .)
if [ "$N" -ge 1 ] && [ "$N" -le 40 ]; then
  node scratch-frames.mjs --frames $FR --out /tmp/fl/land2-after --format preview --tier draft > /tmp/r10/land2-after.txt 2>&1; echo "EXIT landing2-frames-after($TIP,seven-and-wait) $? $(date -u)" >> $L
  $G show $OLD:src/boss/fight/choreo.ts > src/boss/fight/choreo.ts.tmpx && mv src/boss/fight/choreo.ts.tmpx src/boss/fight/choreo.ts
  node scratch-frames.mjs --frames $FR --out /tmp/fl/land2-before --format preview --tier draft > /tmp/r10/land2-before.txt 2>&1; echo "EXIT landing2-frames-before(choreo of $OLD,seven-and-wait) $? $(date -u)" >> $L
  $G show $TIP:src/boss/fight/choreo.ts > src/boss/fight/choreo.ts.tmpx && mv src/boss/fight/choreo.ts.tmpx src/boss/fight/choreo.ts
  python3 /tmp/fl/cmpdir.py /tmp/fl/land2-before /tmp/fl/land2-after > /tmp/r10/land2.cmp 2>&1; echo "EXIT landing2-cmp $? $(date -u)" >> $L
else echo "EXIT landing2-list-size-$N 1 $(date -u)" >> $L; fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
ok=0; for f in src/boss/fight/choreo.ts src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT landing2-restored $ok $(date -u)" >> $L
