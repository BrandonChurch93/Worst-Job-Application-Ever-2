L=/tmp/r10/j18.log
G="git -C /tmp/dr"
NEW=a4eee659; OLD=57150dd6
FR=5870,5872,5874,5876,5877,5878,5879,5880,5881,5882,5883,5884,5890,5900
FILES="src/cursor/film/spent.ts src/pages/step3/spent.ts src/pages/step3/index.ts"
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
ok=0; for f in $FILES src/film-order.json; do [ "$($G rev-parse $NEW:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT card0-tree-is-$NEW $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
for f in $FILES; do $G show $OLD:$f > $f.tmpx && mv $f.tmpx $f; done
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-0e --format preview --tier draft > /tmp/r10/rest-0e.txt 2>&1; echo "EXIT card0-frames($OLD,seven-and-wait) $? $(date -u)" >> $L
for f in $FILES; do $G show $NEW:$f > $f.tmpx && mv $f.tmpx $f; done
cp /tmp/r10/sw/off-j23.json src/film-order.json
ok=0; for f in $FILES src/film-order.json; do [ "$($G rev-parse $NEW:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT card0-restored $ok $(date -u)" >> $L
