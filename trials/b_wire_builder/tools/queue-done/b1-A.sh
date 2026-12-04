L=/tmp/r10/j18.log
G="git -C /tmp/dr"
OLD=$(cat /tmp/fl/held/b1-A.old)
P=/home/user/.perplexity/attachments/393b2ecfbe0b4e38897f0eed22524e47/item7-v14-on-v13b.patch
FR=5601,5604,5611,5661,5961,6141,6226,6261,6291,6135,6144,6153,6162,6171,6180,6189,6198,6207,6216,6225,6234,6243,6252
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
[ "$(md5sum $P | cut -c1-32)" = 8cac069a4fc041e64a179bc699c7b4bc ] && [ "$($G rev-parse --short=8 HEAD)" = $OLD ] && [ -z "$($G status --porcelain)" ]; r=$?; echo "EXIT A-ready(md5,head,clean) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G apply --cached $P; r=$?; echo "EXIT A-apply $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" commit -q -F /tmp/fl/held/b1-A.msg
echo "EXIT A-commit $? $(date -u)" >> $L
$G checkout -q HEAD -- src tests; $G sparse-checkout reapply; [ -z "$($G status --porcelain)" ]; echo "EXIT A-dr-clean $? $(date -u)" >> $L
NEW=$($G rev-parse --short=8 HEAD); echo "NOTE A-tip $NEW" >> $L
for T in /tmp/int /tmp/j16on; do
  for f in $($G diff --name-only --diff-filter=AM $OLD $NEW -- src tests tools); do mkdir -p $(dirname $T/$f); $G show $NEW:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done
  $G ls-tree -r $NEW -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT same-$T-$NEW $? $(date -u)" >> $L
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j30.txt 2>&1; echo "EXIT tsc-j30($NEW) $? $(date -u)" >> $L
cd /tmp/int && npx vitest run tests/cursor-act.test.ts tests/cursor-direct.test.ts tests/c8s-acting.test.ts tests/cursor-fit.test.ts tests/cursor-act-knock.test.ts tests/cursor-act-mend.test.ts tests/site-pointer.test.ts > /tmp/r10/A-seven.raw 2>&1; echo "EXIT A-seven-cursor-files($NEW,off) $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/live-same.mjs > /tmp/r10/step3-j30.txt 2>&1; echo "EXIT step3-j30($NEW) $? $(date -u)" >> $L
cd /tmp/j16on || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $FR --out /tmp/fl/rest-2 --format preview --tier draft > /tmp/r10/rest-2.txt 2>&1; echo "EXIT rest-frames-2($NEW,seven-and-wait) $? $(date -u)" >> $L
node scratch-units.mjs > /tmp/r10/units-j30.txt 2>&1; echo "EXIT units-j30($NEW,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $NEW:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT rest-2-restored $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/rest-1 /tmp/fl/rest-2 > /tmp/r10/rest-12.cmp 2>&1; echo "EXIT rest-12-cmp $? $(date -u)" >> $L
