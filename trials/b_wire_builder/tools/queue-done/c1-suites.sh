L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=$(cat /tmp/fl/held/c0.tip); TAG=$(cat /tmp/fl/held/c0.tag)
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
[ "$($G rev-parse --short=8 HEAD)" = $TIP ] && [ -z "$($G status --porcelain)" ]; r=$?; echo "EXIT $TAG-suites-head-is-$TIP-and-clean $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
T=/tmp/int
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
(cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; r=$?; echo "EXIT $TAG-suites-same-$T-$TIP $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
echo "suite-$TAG-off start $(date -u) tip $TIP film-order $(md5sum < /tmp/int/src/film-order.json)" > /tmp/r10/suite-$TAG-off.start
cd /tmp/int && npx vitest run > /tmp/r10/suite-$TAG-off.txt 2>&1; echo "EXIT suite-$TAG-off($TIP,all-switches-off) $? $(date -u)" | tee /tmp/r10/suite-$TAG-off.exit >> $L
cd /tmp/int && npx vitest run tests/c8-wounds.test.ts -t "takes the old stumps and teeth away only while there is a film frame" > /tmp/r10/$TAG-438-off.raw 2>&1; echo "EXIT $TAG-wounds-438-alone($TIP,off) $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-and-wait-j23.json /tmp/int/src/film-order.json
echo "suite-$TAG-on start $(date -u) tip $TIP film-order $(md5sum < /tmp/int/src/film-order.json)" > /tmp/r10/suite-$TAG-on.start
cd /tmp/int && npx vitest run > /tmp/r10/suite-$TAG-on.txt 2>&1; echo "EXIT suite-$TAG-on($TIP,seven-and-wait) $? $(date -u)" | tee /tmp/r10/suite-$TAG-on.exit >> $L
cd /tmp/int && npx vitest run tests/c8-wounds.test.ts -t "takes the old stumps and teeth away only while there is a film frame" > /tmp/r10/$TAG-438-on.raw 2>&1; echo "EXIT $TAG-wounds-438-alone($TIP,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json /tmp/int/src/film-order.json
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(cd /tmp/int && git hash-object src/film-order.json)" ]; echo "EXIT $TAG-int-restored $? $(date -u)" >> $L
BASE=a4eee659
PF="src/boss/film/shots.ts src/boss/film/path.ts"
PR=/home/user/.perplexity/attachments/83c5ad8f1a39473a8f1d6f68141d4863/wreck-probe-round2-lens-readers.test.ts
mkdir -p /tmp/wreck-r2
cd /tmp/int
cp $PR tests/zz-r2.test.ts
for f in $PF; do $G show $BASE:$f > $f.tmpx && mv $f.tmpx $f; done
ZTREE=a4 ZLEN=1 ZR2=le node_modules/.bin/vitest run tests/zz-r2.test.ts > /tmp/r10/zz-without.raw 2>&1; echo "EXIT wreck-probe-without($BASE) $? $(date -u)" >> $L
for n in out full; do mv /tmp/wreck-r2/$n-a4-tree-le.json /tmp/wreck-r2/$n-a4-tree-le.without.json; done
for f in $PF; do cp /tmp/r10/cam1/$f $f.tmpx && mv $f.tmpx $f; done
ZTREE=a4 ZLEN=1 ZR2=le node_modules/.bin/vitest run tests/zz-r2.test.ts > /tmp/r10/zz-with.raw 2>&1; echo "EXIT wreck-probe-with($BASE+77c30c65) $? $(date -u)" >> $L
for n in out full; do mv /tmp/wreck-r2/$n-a4-tree-le.json /tmp/wreck-r2/$n-a4-tree-le.with.json; done
rm -f tests/zz-r2.test.ts
for f in $PF; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in $PF src/film-order.json; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; [ -e tests/zz-r2.test.ts ] && ok=1; echo "EXIT $TAG-probe-restored $ok $(date -u)" >> $L
