L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
FILES="src/boss/film/shots.ts src/boss/film/path.ts tests/k-fight-lens.test.ts"
FR=12400,12430,12450,12461,12463,12480,12500,12520,12540,12560,12570,12572,12580,12590,12594,12820,12860,12880,12890,12896,12897,12898,12900,12902,12905,12908,12911,12914,12917
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT cam2-trees-are-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cd /tmp/j16on
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/cam2-0 --format preview --tier draft > /tmp/r10/cam2-0.txt 2>&1; echo "EXIT cam2-frames-before($TIP,seven-and-wait) $? $(date -u)" >> $L
for f in $FILES; do cp /tmp/r10/cam1/$f $f.tmpx && mv $f.tmpx $f; done
node scratch-frames.mjs --frames $FR --out /tmp/fl/cam2-1 --format preview --tier draft > /tmp/r10/cam2-1.txt 2>&1; echo "EXIT cam2-frames-after($TIP+77c30c65,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $FILES; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT cam2-trees-restored-$TIP $ok $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/cam2-0 /tmp/fl/cam2-1 > /tmp/r10/cam2-01.cmp 2>&1; echo "EXIT cam2-01-cmp $? $(date -u)" >> $L
