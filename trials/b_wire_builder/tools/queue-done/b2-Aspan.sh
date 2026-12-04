L=/tmp/r10/j18.log
G="git -C /tmp/dr"
NEW=a4eee659; OLD=c33d200a
FR=5540,5560,5580,5590,5595,5598,5600,5700,5760,5820,5880,5920,5940,5950,5970,5980,5990,6000,6010,6020,6030,6040,6050,6060,6070,6080,6090,6100,6110,6120,6130
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; r=$?; echo "EXIT Aspan-tree-is-$NEW $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-2b --format preview --tier draft > /tmp/r10/rest-2b.txt 2>&1; echo "EXIT Aspan-frames-with-A($NEW,seven-and-wait) $? $(date -u)" >> $L
$G show $OLD:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-1b --format preview --tier draft > /tmp/r10/rest-1b.txt 2>&1; echo "EXIT Aspan-frames-without-A($OLD,seven-and-wait) $? $(date -u)" >> $L
$G show $NEW:src/cursor/film/spent.ts > src/cursor/film/spent.ts.tmpx && mv src/cursor/film/spent.ts.tmpx src/cursor/film/spent.ts
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $NEW:src/cursor/film/spent.ts)" = "$(git hash-object src/cursor/film/spent.ts)" ] && [ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT Aspan-restored $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/rest-1b /tmp/fl/rest-2b > /tmp/r10/rest-12b.cmp 2>&1; echo "EXIT Aspan-cmp $? $(date -u)" >> $L
