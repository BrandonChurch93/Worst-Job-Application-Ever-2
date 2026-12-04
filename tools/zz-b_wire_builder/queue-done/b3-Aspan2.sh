L=/tmp/r10/j18.log
G="git -C /tmp/dr"
NEW=a4eee659; OLD=c33d200a
FR=5252,5280,5295,5300,5302,5303,5304,5306,5310,5320,5330,5400,5460,5500,5885,5890,5895,5900,5905,5910,5915
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; r=$?; echo "EXIT Aspan2-tree-is-$NEW $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-2c --format preview --tier draft > /tmp/r10/rest-2c.txt 2>&1; echo "EXIT Aspan2-frames-with-A($NEW,seven-and-wait) $? $(date -u)" >> $L
$G show $OLD:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-1c --format preview --tier draft > /tmp/r10/rest-1c.txt 2>&1; echo "EXIT Aspan2-frames-without-A($OLD,seven-and-wait) $? $(date -u)" >> $L
$G show $NEW:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT Aspan2-restored $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/rest-1c /tmp/fl/rest-2c > /tmp/r10/rest-12c.cmp 2>&1; echo "EXIT Aspan2-cmp $? $(date -u)" >> $L
