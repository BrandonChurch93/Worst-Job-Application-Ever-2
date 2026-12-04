L=/tmp/r10/j18.log
G="git -C /tmp/dr"
OLD=ccd38349; NEW=43a5f001
FR=8236,8242,8243,8244,8248,8256,8261,8262,8266,8300,9060,9061,9062,9063,9064,9065,9066,9067,9070
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/int && npx vitest run tests/c8s-boss*.test.ts tests/*fight*.test.ts > /tmp/r10/bf-before.raw 2>&1; echo "EXIT bossfight-tests-before($OLD) $? $(date -u)" >> $L
cd /tmp/j16on && node scratch-frames.mjs --frames $FR --out /tmp/fl/bf-before --format preview --tier draft > /tmp/r10/bf-before.txt 2>&1; echo "EXIT bossfight-frames-before($OLD) $? $(date -u)" >> $L
for T in /tmp/int /tmp/j16on; do
  for f in $($G diff --name-only --diff-filter=AM $OLD $NEW -- src tests tools); do $G show $NEW:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done
  $G ls-tree -r $NEW -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT same-$T-$NEW $? $(date -u)" >> $L
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j26.txt 2>&1; echo "EXIT tsc-j26($NEW) $? $(date -u)" >> $L
cd /tmp/int && npx vitest run tests/c8s-boss*.test.ts tests/*fight*.test.ts > /tmp/r10/bf-after.raw 2>&1; echo "EXIT bossfight-tests-after($NEW) $? $(date -u)" >> $L
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on && node scratch-frames.mjs --frames $FR --out /tmp/fl/bf-after --format preview --tier draft > /tmp/r10/bf-after.txt 2>&1; echo "EXIT bossfight-frames-after($NEW) $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/bf-before /tmp/fl/bf-after > /tmp/r10/bf.cmp 2>&1; echo "EXIT bossfight-cmp $? $(date -u)" >> $L
