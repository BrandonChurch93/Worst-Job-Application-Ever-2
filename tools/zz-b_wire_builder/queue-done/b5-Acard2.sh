L=/tmp/r10/j18.log
G="git -C /tmp/dr"
NEW=a4eee659; OLD=c33d200a
FR=5876,5877,5878,5879,5880,5881,5882,5883,5884,5885,5886,5887,5888,5889,5890,5891,5892,5893,5894,5895,5896,5897,5898,5899,5900
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; r=$?; echo "EXIT Acard2-tree-is-$NEW $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-2e --format preview --tier draft > /tmp/r10/rest-2e.txt 2>&1; echo "EXIT Acard2-frames-with-A($NEW,seven-and-wait) $? $(date -u)" >> $L
$G show $OLD:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-1e --format preview --tier draft > /tmp/r10/rest-1e.txt 2>&1; echo "EXIT Acard2-frames-without-A($OLD,seven-and-wait) $? $(date -u)" >> $L
$G show $NEW:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT Acard2-restored $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/rest-1e /tmp/fl/rest-2e > /tmp/r10/rest-12e.cmp 2>&1; echo "EXIT Acard2-cmp $? $(date -u)" >> $L
