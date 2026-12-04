L=/tmp/r10/j18.log
G="git -C /tmp/dr"
OLD=6ef8d7ec; NEW=ccd38349
FR=8064,8075,8076,8079,8082,8087,8088,8104,8300
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
for f in cut/CUTLIST.json cut/CUES.md cut/SHOTS.md; do $G show $OLD:$f > /tmp/j16on/$f.tmpx && mv /tmp/j16on/$f.tmpx /tmp/j16on/$f; done
cd /tmp/int && npx vitest run tests/k-*.test.ts > /tmp/r10/k-j24.raw 2>&1; echo "EXIT k-tests-j24($OLD) $? $(date -u)" >> $L
cd /tmp/j16on && node scratch-frames.mjs --frames $FR --out /tmp/fl/cam-j24 --format preview --tier draft > /tmp/r10/cam-j24.txt 2>&1; echo "EXIT cam-frames-j24($OLD) $? $(date -u)" >> $L
for T in /tmp/int /tmp/j16on; do
  for f in $($G diff --name-only --diff-filter=AM $OLD $NEW -- src tests tools); do $G show $NEW:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done
  $G ls-tree -r $NEW -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT same-$T-$NEW $? $(date -u)" >> $L
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j25.txt 2>&1; echo "EXIT tsc-j25($NEW) $? $(date -u)" >> $L
cd /tmp/int && npx vitest run tests/k-*.test.ts > /tmp/r10/k-j25.raw 2>&1; echo "EXIT k-tests-j25($NEW) $? $(date -u)" >> $L
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on && node scratch-frames.mjs --frames $FR --out /tmp/fl/cam-j25 --format preview --tier draft > /tmp/r10/cam-j25.txt 2>&1; echo "EXIT cam-frames-j25($NEW) $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/cam-j24 /tmp/fl/cam-j25 > /tmp/r10/cam.cmp 2>&1; echo "EXIT cam-cmp $? $(date -u)" >> $L
