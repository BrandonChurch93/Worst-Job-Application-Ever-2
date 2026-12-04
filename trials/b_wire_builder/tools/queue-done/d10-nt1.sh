L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
CAMP=/home/user/.perplexity/attachments/1f213ab8c1a84082a2603679ac7f4dc0/camera-NEW-first-cut-on-8cb12ad3.patch
CAMMD=228617bad0ce93f55e179b09c68b2874
TAG=nt1
W1=/home/user/.perplexity/attachments/180ae381bc9a46958e7694be90e1a301/wreck-1-stump-face.patch
W3=/home/user/.perplexity/attachments/c5d6bcab283d4beab370212e50356ec6/wreck-3b-top-out-of-rest.patch
W2=/home/user/.perplexity/attachments/c5d6bcab283d4beab370212e50356ec6/wreck-2b-top-held-probe-on-3b.patch
F=12462,12560,12572,12580,12600,12608,12615,12617,12620,12623,12625,12630,12640,12760,12885,12908,12914,12920,12943,12961
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
git ls-tree -r --name-only $TIP -- src tools content > /tmp/r10/$TAG-files.txt
same() { ok=0; while read f; do [ -f "$f" ] && [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { ok=1; echo "$f" >> /tmp/r10/$TAG-notsame.txt; }; done < /tmp/r10/$TAG-files.txt; return $ok; }
rm -f /tmp/r10/$TAG-notsame.txt; same; r=$?; echo "EXIT $TAG-tree-is-$TIP(all files of src,tools,content by hash) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
[ "$(md5sum < $CAMP | cut -c1-32)" = "$CAMMD" ]; r=$?; echo "EXIT $TAG-camera-md5-${CAMMD:0:8} $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
rm -rf /tmp/fl/$TAG-T /tmp/fl/$TAG-R /tmp/fl/$TAG-P
mkdir -p /tmp/r10/$TAG-keep; cp pipeline/change002/camera.md /tmp/r10/$TAG-keep/camera.md; $G show $TIP:pipeline/change002/camera.md > pipeline/change002/camera.md.tmpx && mv pipeline/change002/camera.md.tmpx pipeline/change002/camera.md
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $F --out /tmp/fl/$TAG-T --format preview --tier draft > /tmp/r10/$TAG-T.txt 2>&1; echo "EXIT $TAG-tip($TIP,seven-and-wait,fresh-session,order-as-listed,draft) $? $(date -u)" >> $L
git apply -p1 $CAMP > /tmp/r10/$TAG-ap-cam.txt 2>&1; a=$?; echo "EXIT $TAG-apply-camera(${CAMMD:0:8}) $a $(date -u)" >> $L
git apply -p1 $W1 > /tmp/r10/$TAG-ap-w1.txt 2>&1; b=$?; echo "EXIT $TAG-apply-wreck-1(64da4922) $b $(date -u)" >> $L
git apply -p1 $W3 > /tmp/r10/$TAG-ap-w3.txt 2>&1; c=$?; echo "EXIT $TAG-apply-wreck-3b(834d82e8) $c $(date -u)" >> $L
[ "$(md5sum < src/arena/wounds/cuts.ts | cut -c1-32)" = 3872a63e5d266f2ec991579d637ff002 ] && [ "$(md5sum < src/arena/wounds/stands.ts | cut -c1-32)" = 3c7065b6d07dc4a148aae0b00490af43 ]; m=$?; echo "EXIT $TAG-riding-md5-as-stated $m $(date -u)" >> $L
if [ $a = 0 ] && [ $b = 0 ] && [ $c = 0 ] && [ $m = 0 ]; then
npx tsc --noEmit -p . > /tmp/r10/$TAG-tsc-R.txt 2>&1; echo "EXIT $TAG-tsc-riding $? $(date -u)" >> $L
node scratch-frames.mjs --frames $F --out /tmp/fl/$TAG-R --format preview --tier draft > /tmp/r10/$TAG-R.txt 2>&1; echo "EXIT $TAG-riding($TIP+${CAMMD:0:8}+64da4922+834d82e8,no-switch,seven-and-wait,fresh-session,same-order,draft) $? $(date -u)" >> $L
git apply -p1 $W2 > /tmp/r10/$TAG-ap-w2.txt 2>&1; d=$?; echo "EXIT $TAG-apply-wreck-2b(bb543a51) $d $(date -u)" >> $L
[ "$(md5sum < src/arena/wounds/cuts.ts | cut -c1-32)" = b847b9a9087241f4a6c4c40340245330 ]; m2=$?; echo "EXIT $TAG-probe-md5-as-stated $m2 $(date -u)" >> $L
if [ $d = 0 ] && [ $m2 = 0 ]; then
npx tsc --noEmit -p . > /tmp/r10/$TAG-tsc-P.txt 2>&1; echo "EXIT $TAG-tsc-probe $? $(date -u)" >> $L
VITE_WJA_TOP_HELD=1 npx vite build > /tmp/r10/$TAG-build-P.txt 2>&1; echo "EXIT $TAG-build-probe(VITE_WJA_TOP_HELD=1) $? $(date -u)" >> $L
VITE_WJA_TOP_HELD=1 node scratch-frames.mjs --frames $F --out /tmp/fl/$TAG-P --format preview --tier draft > /tmp/r10/$TAG-P.txt 2>&1; echo "EXIT $TAG-probe($TIP+${CAMMD:0:8}+64da4922+834d82e8+bb543a51,top-held,seven-and-wait,fresh-session,same-order,draft) $? $(date -u)" >> $L
fi
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
git status --porcelain --untracked-files=all -- src tools content tests > /tmp/r10/$TAG-status.txt
while read f; do $G show $TIP:$f > /tmp/r10/$TAG-one.tmp 2>/dev/null && { cmp -s /tmp/r10/$TAG-one.tmp $f || cp /tmp/r10/$TAG-one.tmp $f; }; done < /tmp/r10/$TAG-files.txt
for f in $(git apply --numstat $CAMP $W1 $W3 $W2 2>/dev/null | cut -f3 | sort -u); do $G cat-file -e $TIP:$f 2>/dev/null || { mkdir -p /tmp/r10/$TAG-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/$TAG-added/$f; }; done
cp /tmp/r10/$TAG-keep/camera.md pipeline/change002/camera.md; [ "$(md5sum < pipeline/change002/camera.md)" = "$(md5sum < /tmp/r10/$TAG-keep/camera.md)" ]; echo "EXIT $TAG-camera-md-put-back $? $(date -u)" >> $L
rm -f /tmp/r10/$TAG-notsame.txt; same; echo "EXIT $TAG-tree-restored-$TIP(all files by hash) $? $(date -u)" >> $L
npx vite build > /tmp/r10/$TAG-build-clean.txt 2>&1; echo "EXIT $TAG-build-clean(no-switch,$TIP) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/$TAG-T /tmp/fl/$TAG-R > /tmp/r10/$TAG-R.cmp 2>&1; echo "EXIT $TAG-riding-cmp $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/$TAG-T /tmp/fl/$TAG-P > /tmp/r10/$TAG-P.cmp 2>&1; echo "EXIT $TAG-probe-cmp $? $(date -u)" >> $L
