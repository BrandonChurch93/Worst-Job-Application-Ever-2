L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=57150dd6
FR=5601,5604,5611,5661,5961,6141,6226,6261,6291,6135,6144,6153,6162,6171,6180,6189,6198,6207,6216,6225,6234,6243,6252
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
ok=0; for f in src/app.ts src/film-order.json src/pages/step3/index.ts src/pages/step3/spent.ts src/cursor/film/spent.ts src/film/cut.ts; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT rest-tree-is-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-0 --format preview --tier draft > /tmp/r10/rest-0.txt 2>&1; echo "EXIT rest-frames-0($TIP,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT rest-0-restored $? $(date -u)" >> $L
