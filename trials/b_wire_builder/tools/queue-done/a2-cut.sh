L=/tmp/r10/j18.log
G="git -C /tmp/dr"
OLD=43a5f001; NEW=7380374e
for T in /tmp/int /tmp/j16on; do
  for f in $($G diff --name-only --diff-filter=AM $OLD $NEW -- src tests tools); do $G show $NEW:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done
  $G ls-tree -r $NEW -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT same-$T-$NEW $? $(date -u)" >> $L
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j27.txt 2>&1; echo "EXIT tsc-j27($NEW) $? $(date -u)" >> $L
cd /tmp/j16on || exit 1
mkdir -p /tmp/r10/cut-j27-off /tmp/r10/cut-j27-on
node tools/cut.mjs > /tmp/r10/cut-j27-off.txt 2>&1; echo "EXIT cut-j27-off($NEW) $? $(date -u)" >> $L
cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-j27-off/
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node tools/cut.mjs > /tmp/r10/cut-j27-on.txt 2>&1; echo "EXIT cut-j27-on($NEW) $? $(date -u)" >> $L
cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-j27-on/
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in cut/CUTLIST.json cut/CUES.md cut/SHOTS.md; do $G show $NEW:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in src/film/cut.ts cut/CUTLIST.json cut/CUES.md cut/SHOTS.md src/film-order.json; do [ "$($G rev-parse $NEW:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT cut-j27-restored $ok $(date -u)" >> $L
