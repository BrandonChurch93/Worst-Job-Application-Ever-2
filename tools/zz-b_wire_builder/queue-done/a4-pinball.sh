L=/tmp/r10/j18.log
G="git -C /tmp/dr"
OLD=7380374e; NEW=fd89ef45
FR=6900,6906,6910,6914,6916,6918,6919,6921,6931,6996,7017,7030
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on || exit 1
ok=0; for f in src/app.ts src/boss/fight/choreo.ts src/film-order.json src/pages/step3/index.ts; do [ "$($G rev-parse $OLD:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT pinball-tree-is-$OLD $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
node scratch-frames.mjs --frames $FR --out /tmp/fl/pb-before --format preview --tier draft > /tmp/r10/pb-before.txt 2>&1; echo "EXIT pinball-frames-before($OLD,off) $? $(date -u)" >> $L
for T in /tmp/int /tmp/j16on; do
  for f in $($G diff --name-only --diff-filter=AM $OLD $NEW -- src tests tools); do mkdir -p $(dirname $T/$f); $G show $NEW:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done
  $G ls-tree -r $NEW -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT same-$T-$NEW $? $(date -u)" >> $L
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j28.txt 2>&1; echo "EXIT tsc-j28($NEW) $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/live-same.mjs > /tmp/r10/step3-j28.txt 2>&1; echo "EXIT step3-j28($NEW) $? $(date -u)" >> $L
cd /tmp/j16on && node scratch-frames.mjs --frames $FR --out /tmp/fl/pb-after --format preview --tier draft > /tmp/r10/pb-after.txt 2>&1; echo "EXIT pinball-frames-after($NEW,off) $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/pb-before /tmp/fl/pb-after > /tmp/r10/pb.cmp 2>&1; echo "EXIT pinball-cmp $? $(date -u)" >> $L
