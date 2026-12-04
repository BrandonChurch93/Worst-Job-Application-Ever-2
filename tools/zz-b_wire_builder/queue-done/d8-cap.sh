L=/tmp/r10/j18.log
cd /tmp/int
[ "$(git -C /tmp/dr rev-parse a4eee659:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || { echo "EXIT cap-tree-not-clean 1 $(date -u)" >> $L; exit 1; }
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
npx vitest run tests/c8s-boss-capclear.test.ts --testTimeout=600000 > /tmp/r10/cap-on.raw 2>&1; echo "EXIT capclear-alone(a4eee659,seven-and-wait,time-limit-600s-on-the-command-line) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$(git -C /tmp/dr rev-parse a4eee659:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT cap-int-restored $? $(date -u)" >> $L
