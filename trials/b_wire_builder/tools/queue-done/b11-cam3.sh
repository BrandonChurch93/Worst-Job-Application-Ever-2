L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
FILES="src/boss/film/shots.ts src/boss/film/path.ts tests/k-fight-lens.test.ts"
FR=12598,12605,12615,12620,12625,12630
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT cam3-trees-are-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cd /tmp/j16on
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/cam3-0 --format preview --tier draft > /tmp/r10/cam3-0.txt 2>&1; echo "EXIT cam3-frames-before($TIP,seven-and-wait) $? $(date -u)" >> $L
for f in $FILES; do cp /tmp/r10/cam1/$f $f.tmpx && mv $f.tmpx $f; done
node scratch-frames.mjs --frames $FR --out /tmp/fl/cam3-1 --format preview --tier draft > /tmp/r10/cam3-1.txt 2>&1; echo "EXIT cam3-frames-after($TIP+77c30c65,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $FILES; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT cam3-trees-restored-$TIP $ok $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/cam3-0 /tmp/fl/cam3-1 > /tmp/r10/cam3-01.cmp 2>&1; echo "EXIT cam3-01-cmp $? $(date -u)" >> $L
