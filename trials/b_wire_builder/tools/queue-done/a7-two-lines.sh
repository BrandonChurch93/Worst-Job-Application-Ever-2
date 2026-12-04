L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=57150dd6
cd /tmp/int || exit 1
ok=0; for f in src/arena/clear.ts src/arena/lava/index.ts src/film-order.json; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT two-lines-tree-is-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
T="tests/k-fight-shots.test.ts tests/c8-wounds.test.ts"
npx vitest run $T > /tmp/r10/two-with-off.raw 2>&1; echo "EXIT two-lines-with-7cbd4bb4-off $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
npx vitest run $T > /tmp/r10/two-with-on.raw 2>&1; echo "EXIT two-lines-with-7cbd4bb4-seven-and-wait $? $(date -u)" >> $L
patch -R -p1 < /tmp/r10/7cbd-src.diff > /tmp/r10/two-unpatch.txt 2>&1; echo "EXIT two-lines-7cbd4bb4-src-taken-out $? $(date -u)" >> $L
npx vitest run $T > /tmp/r10/two-without-on.raw 2>&1; echo "EXIT two-lines-without-7cbd4bb4-seven-and-wait $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
npx vitest run $T > /tmp/r10/two-without-off.raw 2>&1; echo "EXIT two-lines-without-7cbd4bb4-off $? $(date -u)" >> $L
for f in src/arena/clear.ts src/arena/lava/index.ts; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done; rm -f src/arena/clear.ts.orig src/arena/lava/index.ts.orig src/arena/*.rej src/arena/lava/*.rej
ok=0; for f in src/arena/clear.ts src/arena/lava/index.ts src/film-order.json; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT two-lines-restored $ok $(date -u)" >> $L
