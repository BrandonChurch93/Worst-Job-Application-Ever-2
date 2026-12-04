L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
TAG=jump
A=/home/user/.perplexity/attachments
CAMP=$A/1f213ab8c1a84082a2603679ac7f4dc0/camera-NEW-first-cut-on-8cb12ad3.patch
P1=$A/57233ccaee0e4c06ae5adbfb10f2628b/0001-Fight-film-only-the-fore-shoe-of-9043-and-9044-set-d.patch
P2=$A/75710472bc1b4a30a470a38b2c6cce02/0001-Fight-film-only-the-throw-of-9046-to-9062-is-drawn-o.patch
P3=$A/650ed77a3f1a47219ea9485f3294b24a/fist-stack-e-on-wiring-cursor.patch
F=8676,8677
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
git ls-tree -r --name-only $TIP -- src tools content > /tmp/r10/$TAG-files.txt
git apply --numstat --exclude=pipeline/change002/camera.md $CAMP $P1 $P2 $P3 | cut -f3 | sort -u > /tmp/r10/$TAG-touched.txt
same() { ok=0; while read f; do [ -f "$f" ] && [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { ok=1; echo "$f" >> /tmp/r10/$TAG-notsame.txt; }; done; return $ok; }
rm -f /tmp/r10/$TAG-notsame.txt; cat /tmp/r10/$TAG-files.txt | same; r=$?; echo "EXIT $TAG-tree-is-$TIP(all files of src,tools,content by hash) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
for f in $(grep "^tests/" /tmp/r10/$TAG-touched.txt); do $G cat-file -e $TIP:$f 2>/dev/null && { [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { echo "EXIT $TAG-test-file-not-the-tips($f) 1 $(date -u)" >> $L; exit 1; }; }; done
rm -rf /tmp/fl/$TAG-T /tmp/fl/$TAG-X
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $F --out /tmp/fl/$TAG-T --format preview --tier draft > /tmp/r10/$TAG-T.txt 2>&1; echo "EXIT $TAG-tip($TIP,seven-and-wait,fresh-session,8676-then-8677,draft) $? $(date -u)" >> $L
git apply -p1 --exclude=pipeline/change002/camera.md $CAMP > /tmp/r10/$TAG-ap-cam.txt 2>&1; a=$?; echo "EXIT $TAG-apply-camera-without-its-doc-file(228617ba) $a $(date -u)" >> $L
git apply -p1 $P1 > /tmp/r10/$TAG-ap-1.txt 2>&1; b=$?; echo "EXIT $TAG-apply-toe(2e1121cc) $b $(date -u)" >> $L
git apply -p1 $P2 > /tmp/r10/$TAG-ap-2.txt 2>&1; c=$?; echo "EXIT $TAG-apply-way-c(60a8906a) $c $(date -u)" >> $L
git apply -p1 $P3 > /tmp/r10/$TAG-ap-3.txt 2>&1; d=$?; echo "EXIT $TAG-apply-fist-stack(f74f44b8) $d $(date -u)" >> $L
if [ $a = 0 ] && [ $b = 0 ] && [ $c = 0 ] && [ $d = 0 ]; then
npx tsc --noEmit -p . > /tmp/r10/$TAG-tsc.txt 2>&1; echo "EXIT $TAG-tsc($TIP+228617ba+2e1121cc+60a8906a+f74f44b8) $? $(date -u)" >> $L
node scratch-frames.mjs --frames $F --out /tmp/fl/$TAG-X --format preview --tier draft > /tmp/r10/$TAG-X.txt 2>&1; echo "EXIT $TAG-trial($TIP+228617ba+2e1121cc+60a8906a+f74f44b8,seven-and-wait,fresh-session,8676-then-8677,draft) $? $(date -u)" >> $L
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
while read f; do if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > /tmp/r10/$TAG-one.tmp && cp /tmp/r10/$TAG-one.tmp $f; else mkdir -p /tmp/r10/$TAG-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/$TAG-added/$f; fi; done < /tmp/r10/$TAG-touched.txt
rm -f /tmp/r10/$TAG-notsame.txt; cat /tmp/r10/$TAG-files.txt /tmp/r10/$TAG-touched.txt | grep -v "k-fight-long" | sort -u | same; echo "EXIT $TAG-tree-restored-$TIP(all files by hash, and the touched tests) $? $(date -u)" >> $L
npx vite build > /tmp/r10/$TAG-build-clean.txt 2>&1; echo "EXIT $TAG-build-clean(no-switch,$TIP) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/$TAG-T /tmp/fl/$TAG-X > /tmp/r10/$TAG.cmp 2>&1; echo "EXIT $TAG-cmp(tip against trial) $? $(date -u)" >> $L
