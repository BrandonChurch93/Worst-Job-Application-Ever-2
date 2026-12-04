L=/tmp/r10/j18.log
T=/tmp/j16on
cd $T || exit 1
for f in $(git -C /tmp/dr diff --name-only 89c9f672 6ef8d7ec); do git -C /tmp/dr show 89c9f672:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in $(git -C /tmp/dr diff --name-only 89c9f672 6ef8d7ec); do [ "$(git -C /tmp/dr rev-parse 89c9f672:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT cutj23-tree-is-89c9f672 $ok $(date -u)" >> $L
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node tools/cut.mjs > /tmp/r10/cut-j23-seven-and-wait.txt 2>&1; echo "EXIT cut-j23(89c9f672)-seven-and-wait $? $(date -u)" >> $L
mkdir -p /tmp/r10/cut-j23-seven-and-wait && cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-j23-seven-and-wait/
node scratch-units.mjs > /tmp/r10/units-j23-seven-and-wait-b.txt 2>&1; echo "EXIT units-j23(89c9f672)-seven-and-wait $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in $(git -C /tmp/dr diff --name-only 89c9f672 6ef8d7ec); do git -C /tmp/dr show 6ef8d7ec:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in $(git -C /tmp/dr diff --name-only 89c9f672 6ef8d7ec) src/film-order.json; do [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT cutj23-restored-6ef8d7ec $ok $(date -u)" >> $L
git -C $T status --porcelain cut 2>/dev/null | head -3 >> /tmp/r10/cut-j23-seven-and-wait.txt
