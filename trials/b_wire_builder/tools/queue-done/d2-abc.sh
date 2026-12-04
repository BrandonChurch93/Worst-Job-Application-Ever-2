L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
CAM="src/boss/film/shots.ts src/boss/film/path.ts"
WR="src/arena/wounds/cuts.ts src/arena/wounds/stands.ts"
P=/home/user/.perplexity/attachments/180ae381bc9a46958e7694be90e1a301
FA=12462,12560,12572,12580,12600,12608,12615,12617,12620,12623,12625,12630
FB=12908,12914,12920,12943,12961
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
same() { ok=0; for f in $CAM $WR src/film-order.json src/app.ts; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; return $ok; }
same; r=$?; echo "EXIT ab-tree-is-$TIP $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FA --out /tmp/fl/ab-A0 --format preview --tier draft > /tmp/r10/ab-A0.txt 2>&1; echo "EXIT ab-A-before($TIP,seven-and-wait,fresh-session,order-as-listed) $? $(date -u)" >> $L
node scratch-frames.mjs --frames $FB --out /tmp/fl/ab-B0 --format preview --tier draft > /tmp/r10/ab-B0.txt 2>&1; echo "EXIT ab-B-before($TIP,seven-and-wait,fresh-session,order-as-listed) $? $(date -u)" >> $L
for f in $CAM; do cp /tmp/r10/cam1/$f $f.tmpx && mv $f.tmpx $f; done
node scratch-frames.mjs --frames $FB --out /tmp/fl/ab-C1 --format preview --tier draft > /tmp/r10/ab-C1.txt 2>&1; echo "EXIT ab-C-frames($TIP+77c30c65-alone,seven-and-wait,fresh-session,order-as-listed) $? $(date -u)" >> $L
git apply -p1 $P/wreck-1-stump-face.patch > /tmp/r10/ab-apply1.txt 2>&1; echo "EXIT ab-apply-wreck-1(64da4922) $? $(date -u)" >> $L
md5sum $WR > /tmp/r10/ab-md5-1.txt
[ "$(md5sum < src/arena/wounds/cuts.ts | cut -c1-32)" = 20e31abbc041f305a0565c254e2ddc13 ] && [ "$(md5sum < src/arena/wounds/stands.ts | cut -c1-32)" = 3c7065b6d07dc4a148aae0b00490af43 ]; r=$?; echo "EXIT ab-wreck-1-md5-as-stated $r $(date -u)" >> $L
if [ $r = 0 ]; then
npx tsc --noEmit -p . > /tmp/r10/tsc-abA.txt 2>&1; echo "EXIT tsc-abA($TIP+77c30c65+64da4922) $? $(date -u)" >> $L
node scratch-frames.mjs --frames $FA --out /tmp/fl/ab-A1 --format preview --tier draft > /tmp/r10/ab-A1.txt 2>&1; echo "EXIT ab-A-frames($TIP+77c30c65+64da4922,seven-and-wait) $? $(date -u)" >> $L
git apply -p1 $P/wreck-2-top-held-probe.patch > /tmp/r10/ab-apply2.txt 2>&1; echo "EXIT ab-apply-wreck-2(3b23c7e0) $? $(date -u)" >> $L
[ "$(md5sum < src/arena/wounds/cuts.ts | cut -c1-32)" = 9ca862680e92d56a3cba6a0af59a1454 ]; r2=$?; echo "EXIT ab-wreck-2-md5-as-stated $r2 $(date -u)" >> $L
if [ $r2 = 0 ]; then
npx tsc --noEmit -p . > /tmp/r10/tsc-abB.txt 2>&1; echo "EXIT tsc-abB($TIP+77c30c65+64da4922+3b23c7e0) $? $(date -u)" >> $L
VITE_WJA_TOP_HELD=1 npx vite build > /tmp/r10/ab-buildB.txt 2>&1; echo "EXIT ab-build-B(VITE_WJA_TOP_HELD=1) $? $(date -u)" >> $L
VITE_WJA_TOP_HELD=1 node scratch-frames.mjs --frames $FB --out /tmp/fl/ab-B1 --format preview --tier draft > /tmp/r10/ab-B1.txt 2>&1; echo "EXIT ab-B-frames($TIP+77c30c65+64da4922+3b23c7e0,top-held,seven-and-wait) $? $(date -u)" >> $L
fi
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $CAM $WR; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
same; echo "EXIT ab-tree-restored-$TIP $? $(date -u)" >> $L
npx vite build > /tmp/r10/ab-build-clean.txt 2>&1; echo "EXIT ab-build-clean(no-switch,$TIP) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/ab-A0 /tmp/fl/ab-A1 > /tmp/r10/ab-A.cmp 2>&1; echo "EXIT ab-A-cmp $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/ab-B0 /tmp/fl/ab-B1 > /tmp/r10/ab-B.cmp 2>&1; echo "EXIT ab-B-cmp $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/ab-B0 /tmp/fl/ab-C1 > /tmp/r10/ab-C.cmp 2>&1; echo "EXIT ab-C-cmp $? $(date -u)" >> $L
