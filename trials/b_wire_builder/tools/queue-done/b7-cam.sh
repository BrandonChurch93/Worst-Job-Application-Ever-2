L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
FILES="src/boss/film/shots.ts src/boss/film/path.ts tests/k-fight-lens.test.ts"
FR=6400,7003,7423,7447,7659,7783,7843,7913,7983,8033,8143,8293,8343,8463,8473,8476,8477,8600,8672,8674,8689,8697,9100,9706,10300,11000,11700,12100,12191,12192,12243,12363,12462,12571,12595,12643,12750,12895,12920,12943,12961
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT cam-trees-are-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cd /tmp/int
npx vitest run tests/k-*.test.ts > /tmp/r10/cam-k-before-off.raw 2>&1; echo "EXIT cam-k-before($TIP,off) $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
npx vitest run tests/k-*.test.ts > /tmp/r10/cam-k-before-on.raw 2>&1; echo "EXIT cam-k-before($TIP,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
cd /tmp/j16on
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/cam-0 --format preview --tier draft > /tmp/r10/cam-0.txt 2>&1; echo "EXIT cam-frames-before($TIP,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for T in /tmp/int /tmp/j16on; do for f in $FILES; do cp /tmp/r10/cam1/$f $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done; done
cd /tmp/int
npx tsc --noEmit -p . > /tmp/r10/tsc-cam.txt 2>&1; echo "EXIT tsc-cam($TIP+77c30c65) $? $(date -u)" >> $L
npx vitest run tests/k-*.test.ts > /tmp/r10/cam-k-after-off.raw 2>&1; echo "EXIT cam-k-after($TIP+77c30c65,off) $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
npx vitest run tests/k-*.test.ts > /tmp/r10/cam-k-after-on.raw 2>&1; echo "EXIT cam-k-after($TIP+77c30c65,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
cd /tmp/j16on
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/cam-1 --format preview --tier draft > /tmp/r10/cam-1.txt 2>&1; echo "EXIT cam-frames-after($TIP+77c30c65,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
A=6,15,24,27.5,30,33,36,38,41,45,50
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-cam --format preview > /tmp/r10/live-cam.txt 2>&1; echo "EXIT live-cam-off($TIP+77c30c65) $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-kept-j23.json src/film-order.json
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-cam-seven --format preview > /tmp/r10/live-cam-seven.txt 2>&1; echo "EXIT live-cam-seven($TIP+77c30c65) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for T in /tmp/int /tmp/j16on; do for f in $FILES; do $G show $TIP:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done; done
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT cam-trees-restored-$TIP $ok $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/cam-0 /tmp/fl/cam-1 > /tmp/r10/cam-01.cmp 2>&1; echo "EXIT cam-01-cmp $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/live-j23 /tmp/fl/live-cam > /tmp/r10/live-cam.cmp 2>&1; echo "EXIT live-cam-off-cmp $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/live-j23-seven /tmp/fl/live-cam-seven > /tmp/r10/live-cam-seven.cmp 2>&1; echo "EXIT live-cam-seven-cmp $? $(date -u)" >> $L
