L=/tmp/r10/j18.log
cd /tmp/int
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
cp /tmp/r10/zz-seam-probe.test.ts tests/zz-seam-probe.test.ts
npx vitest run tests/zz-seam-probe.test.ts > /tmp/r10/seam-probe.raw 2>&1; echo "EXIT seam-probe(a4eee659,seven-and-wait,scratch-test-in-no-commit) $? $(date -u)" >> $L
rm -f tests/zz-seam-probe.test.ts
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$(git -C /tmp/dr rev-parse a4eee659:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] && [ ! -e tests/zz-seam-probe.test.ts ]; echo "EXIT seam-probe-int-restored $? $(date -u)" >> $L
