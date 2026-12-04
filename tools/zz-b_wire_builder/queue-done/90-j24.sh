L=/tmp/r10/j18.log
G="git -C /tmp/dr"
OLD=89c9f672; NEW=6ef8d7ec
for T in /tmp/int /tmp/j16on; do
  for f in $($G diff --name-only --diff-filter=AM $OLD $NEW -- src tests tools); do $G show $NEW:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done
  $G ls-tree -r $NEW -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT same-$T-$NEW $? $(date -u)" >> $L
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j24.txt 2>&1; echo "EXIT tsc-j24($NEW) $? $(date -u)" >> $L
cd /tmp/j16on
for S in seven-and-wait-j23 seven-kept-j23; do
  cp /tmp/r10/sw/$S.json src/film-order.json
  node scratch-units.mjs > /tmp/r10/units-j24-$S.txt 2>&1; echo "EXIT units-j24-$S $? $(date -u)" >> $L
done
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-push.mjs > /tmp/fl/push-j24.txt 2>&1; echo "EXIT push-j24 $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
cd /tmp/int
for S in seven-and-wait-j23 seven-kept-j23; do
  cp /tmp/r10/sw/$S.json src/film-order.json
  node tools/cut.mjs > /tmp/r10/cut-j24-$S.txt 2>&1; echo "EXIT cut-j24-$S $? $(date -u)" >> $L
  mkdir -p /tmp/r10/cut-j24-$S && cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-j24-$S/
done
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $($G ls-tree -r --name-only $NEW -- cut); do $G show $NEW:$f > /tmp/int/$f.tmpx && mv /tmp/int/$f.tmpx /tmp/int/$f; done
for T in /tmp/int /tmp/j16on; do
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT restored-$T-$NEW $? $(date -u)" >> $L
done
