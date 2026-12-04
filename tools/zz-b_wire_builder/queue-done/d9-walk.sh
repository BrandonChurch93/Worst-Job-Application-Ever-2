L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
CAM="src/boss/film/shots.ts src/boss/film/path.ts"
WR="src/arena/wounds/cuts.ts src/arena/wounds/stands.ts"
P=/home/user/.perplexity/attachments/180ae381bc9a46958e7694be90e1a301
FW=12640,12760,12885
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
same() { ok=0; for f in $CAM $WR src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; return $ok; }
same; r=$?; echo "EXIT walk-tree-is-$TIP $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
rm -rf /tmp/fl/walk-0 /tmp/fl/walk-1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FW --out /tmp/fl/walk-0 --format preview --tier draft > /tmp/r10/walk-0.txt 2>&1; echo "EXIT walk-before($TIP,seven-and-wait,fresh-session,order-12640-12760-12885,draft) $? $(date -u)" >> $L
for f in $CAM; do cp /tmp/r10/cam1/$f $f.tmpx && mv $f.tmpx $f; done
git apply -p1 $P/wreck-1-stump-face.patch > /tmp/r10/walk-apply1.txt 2>&1; echo "EXIT walk-apply-wreck-1(64da4922) $? $(date -u)" >> $L
git apply -p1 $P/wreck-2-top-held-probe.patch > /tmp/r10/walk-apply2.txt 2>&1; echo "EXIT walk-apply-wreck-2(3b23c7e0) $? $(date -u)" >> $L
[ "$(md5sum < src/arena/wounds/cuts.ts | cut -c1-32)" = 9ca862680e92d56a3cba6a0af59a1454 ] && [ "$(md5sum < src/arena/wounds/stands.ts | cut -c1-32)" = 3c7065b6d07dc4a148aae0b00490af43 ]; r2=$?; echo "EXIT walk-wreck-md5-as-stated $r2 $(date -u)" >> $L
if [ $r2 = 0 ]; then
VITE_WJA_TOP_HELD=1 npx vite build > /tmp/r10/walk-build.txt 2>&1; echo "EXIT walk-build(VITE_WJA_TOP_HELD=1) $? $(date -u)" >> $L
VITE_WJA_TOP_HELD=1 node scratch-frames.mjs --frames $FW --out /tmp/fl/walk-1 --format preview --tier draft > /tmp/r10/walk-1.txt 2>&1; echo "EXIT walk-frames($TIP+77c30c65+64da4922+3b23c7e0,top-held,seven-and-wait,fresh-session,same-order,draft) $? $(date -u)" >> $L
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $CAM $WR; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
same; echo "EXIT walk-tree-restored-$TIP $? $(date -u)" >> $L
npx vite build > /tmp/r10/walk-build-clean.txt 2>&1; echo "EXIT walk-build-clean(no-switch,$TIP) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/walk-0 /tmp/fl/walk-1 > /tmp/r10/walk.cmp 2>&1; echo "EXIT walk-cmp $? $(date -u)" >> $L
