L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
FILES="src/boss/film/shots.ts src/boss/film/path.ts"
cd /tmp/int
ok=0; for f in $FILES tests/k-fight-lens.test.ts src/film-order.json; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT b10-tree-is-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
for f in $FILES; do cp /tmp/r10/cam1/$f $f.tmpx && mv $f.tmpx $f; done
npx vitest run tests/k-fight-lens.test.ts tests/k-fight-shots.test.ts > /tmp/r10/cam-old-off.raw 2>&1; echo "EXIT old-lens-test-on-new-table($TIP+shots+path,off) $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
npx vitest run tests/k-fight-lens.test.ts tests/k-fight-shots.test.ts > /tmp/r10/cam-old-on.raw 2>&1; echo "EXIT old-lens-test-on-new-table($TIP+shots+path,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $FILES; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in $FILES tests/k-fight-lens.test.ts src/film-order.json; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT b10-tree-restored-$TIP $ok $(date -u)" >> $L
