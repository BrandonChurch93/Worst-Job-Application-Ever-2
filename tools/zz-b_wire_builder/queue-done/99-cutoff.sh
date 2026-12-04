L=/tmp/r10/j18.log
cd /tmp/j16on || exit 1
[ "$(git -C /tmp/dr rev-parse ccd38349:src/film/cut.ts)" = "$(git hash-object src/film/cut.ts)" ] && [ "$(git -C /tmp/dr rev-parse ccd38349:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT cutoff-tree-clean $? $(date -u)" >> $L
node tools/cut.mjs > /tmp/r10/cut-j25-off.txt 2>&1; echo "EXIT cut-j25-off(ccd38349) $? $(date -u)" >> $L
mkdir -p /tmp/r10/cut-j25-off && cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-j25-off/
for f in cut/CUTLIST.json cut/CUES.md cut/SHOTS.md; do git -C /tmp/dr show ccd38349:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in cut/CUTLIST.json cut/CUES.md cut/SHOTS.md; do [ "$(git -C /tmp/dr rev-parse ccd38349:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT cutoff-restored $ok $(date -u)" >> $L
