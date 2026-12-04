L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
FR=8664,8665,8666,8667
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
ok=0; for f in src/film-order.json src/app.ts src/boss/film/shots.ts src/boss/film/path.ts src/arena/wounds/cuts.ts; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT dots-tree-is-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/dots-draft --format preview --tier draft > /tmp/r10/dots-draft.txt 2>&1; echo "EXIT dots-draft($TIP,seven-and-wait,2-samples) $? $(date -u)" >> $L
node scratch-frames.mjs --frames $FR --out /tmp/fl/dots-review --format preview --tier review > /tmp/r10/dots-review.txt 2>&1; echo "EXIT dots-review($TIP,seven-and-wait,8-samples) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT dots-tree-restored $? $(date -u)" >> $L
