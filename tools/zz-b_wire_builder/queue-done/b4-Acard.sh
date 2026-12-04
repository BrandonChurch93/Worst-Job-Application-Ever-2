L=/tmp/r10/j18.log
G="git -C /tmp/dr"
NEW=a4eee659; OLD=c33d200a
FR=5823,5826,5829,5832,5835,5838,5841,5844,5847,5850,5853,5856,5859,5862,5865,5868,5871,5874,5877,5883
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; r=$?; echo "EXIT Acard-tree-is-$NEW $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-2d --format preview --tier draft > /tmp/r10/rest-2d.txt 2>&1; echo "EXIT Acard-frames-with-A($NEW,seven-and-wait) $? $(date -u)" >> $L
$G show $OLD:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-1d --format preview --tier draft > /tmp/r10/rest-1d.txt 2>&1; echo "EXIT Acard-frames-without-A($OLD,seven-and-wait) $? $(date -u)" >> $L
$G show $NEW:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT Acard-restored $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/rest-1d /tmp/fl/rest-2d > /tmp/r10/rest-12d.cmp 2>&1; echo "EXIT Acard-cmp $? $(date -u)" >> $L
