L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
TAG=bq
A=/home/user/.perplexity/attachments
P1=$A/6467c4306ed444e084cb3b16d57aa03c/boss-hold-mend-324c036a-on-a4eee659.patch
P2=$A/6467c4306ed444e084cb3b16d57aa03c/boss-state-mend-c0d3d6a2-on-a4eee659.patch
P3=$A/32f9a6e37aaf4b81a4def43f4d0008d1/boss-answers-port-on-a4eee659-mends.patch
F=12462,12560,12572,12580,12600,12608,12615,12617,12620,12623,12625,12630,12640,12760,12885,12908,12914,12920,12943,12961
X=12890,12895,12900,12950
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
git ls-tree -r --name-only $TIP -- src tools content > /tmp/r10/$TAG-files.txt
same() { ok=0; while read f; do [ -f "$f" ] && [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { ok=1; echo "$f" >> /tmp/r10/$TAG-notsame.txt; }; done < /tmp/r10/$TAG-files.txt; return $ok; }
rm -f /tmp/r10/$TAG-notsame.txt; same; r=$?; echo "EXIT $TAG-tree-is-$TIP(all files of src,tools,content by hash) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
[ "$(ls /tmp/fl/nt1-T | wc -l)" = 20 ]; echo "EXIT $TAG-tip-side-of-the-twenty-is-nt1-T(drawn 02:1x UTC in the order of F) $? $(date -u)" >> $L
rm -rf /tmp/fl/$TAG-TX /tmp/fl/$TAG-P20 /tmp/fl/$TAG-PX
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $X --out /tmp/fl/$TAG-TX --format preview --tier draft > /tmp/r10/$TAG-TX.txt 2>&1; echo "EXIT $TAG-tip-press($TIP,seven-and-wait,played $X in that order,fresh session,draft) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
ok=0; for p in $P1 $P2 $P3; do git apply -p1 $p > /tmp/r10/$TAG-ap-$(md5sum < $p | cut -c1-8).txt 2>&1; r=$?; echo "EXIT $TAG-apply-$(md5sum < $p | cut -c1-8) $r $(date -u)" >> $L; [ $r = 0 ] || ok=1; done
if [ $ok = 0 ]; then
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames $F --out /tmp/fl/$TAG-P20 --format preview --tier draft > /tmp/r10/$TAG-P20.txt 2>&1; echo "EXIT $TAG-port-twenty($TIP+22c2ead9+e686f2cc+cfffb834,seven-and-wait,the twenty in the order of the tip's side,fresh session,draft) $? $(date -u)" >> $L
node scratch-frames.mjs --frames $X --out /tmp/fl/$TAG-PX --format preview --tier draft > /tmp/r10/$TAG-PX.txt 2>&1; echo "EXIT $TAG-port-press($TIP+22c2ead9+e686f2cc+cfffb834,seven-and-wait,played $X in that order,fresh session,draft) $? $(date -u)" >> $L
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
while read f; do $G show $TIP:$f > /tmp/r10/$TAG-one.tmp 2>/dev/null && { cmp -s /tmp/r10/$TAG-one.tmp $f || cp /tmp/r10/$TAG-one.tmp $f; }; done < /tmp/r10/$TAG-files.txt
for f in $(git apply --numstat $P1 $P2 $P3 2>/dev/null | cut -f3 | sort -u); do $G cat-file -e $TIP:$f 2>/dev/null || { mkdir -p /tmp/r10/$TAG-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/$TAG-added/$f; }; done
rm -f /tmp/r10/$TAG-notsame.txt; same; echo "EXIT $TAG-tree-restored-$TIP(all files by hash) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/nt1-T /tmp/fl/$TAG-P20 > /tmp/r10/$TAG-P20.cmp 2>&1; echo "EXIT $TAG-twenty-cmp(tip against tip+mends+port) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/$TAG-TX /tmp/fl/$TAG-PX > /tmp/r10/$TAG-PX.cmp 2>&1; echo "EXIT $TAG-press-cmp(tip against tip+mends+port) $? $(date -u)" >> $L
