L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=ppboss
OV=/tmp/r10/sw/seven-and-wait-j23.json
I=/tmp/r10/idx-$T.tmp
F=12462,12560,12572,12580,12600,12608,12615,12617,12620,12623,12625,12630,12640,12760,12885,12908,12914,12920,12943,12961
X=12890,12895,12900,12950
O=9467
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
tree=$(GIT_INDEX_FILE=$I $G write-tree); t8=${tree:0:8}; ov8=$(md5sum < $OV | cut -c1-8)
cd /tmp/j16on
git ls-tree -r --name-only $TIP -- src tools content > /tmp/r10/sd-$T-files.txt
same() { ok=0; while read f; do [ -f "$f" ] && [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { ok=1; echo "$f" >> /tmp/r10/sd-$T-notsame.txt; }; done < /tmp/r10/sd-$T-files.txt; return $ok; }
rm -f /tmp/r10/sd-$T-notsame.txt; same; r=$?; echo "EXIT sd-$T-draw-tree-is-$TIP(all files of src,tools,content by hash) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
[ "$(ls /tmp/fl/nt1-T | wc -l)" = 20 ] && [ "$(ls /tmp/fl/bq-TX | wc -l)" = 4 ] && [ "$(ls /tmp/fl/bc-20 | wc -l)" = 20 ] && [ "$(ls /tmp/fl/bc-X | wc -l)" = 4 ]; echo "EXIT sd-$T-kept-sides(tip twenty and press four, cb4be3a6 twenty and press four) $? $(date -u)" >> $L
$G diff --name-status $TIP $tree -- src tools content > /tmp/r10/sd-$T-changed.txt
bad=0
while read s f; do
  if [ "$s" = D ]; then mkdir -p /tmp/r10/sd-$T-gone/$(dirname $f); mv $f /tmp/r10/sd-$T-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
done < /tmp/r10/sd-$T-changed.txt
echo "EXIT sd-$T-draw-tree-is-the-sum($t8, $(wc -l < /tmp/r10/sd-$T-changed.txt) files of src,tools,content changed) $bad $(date -u)" >> $L
if [ $bad = 0 ]; then
rm -rf /tmp/fl/sd-$T-CX /tmp/fl/sd-$T-C1
cp $OV src/film-order.json
node scratch-frames.mjs --frames $X --out /tmp/fl/sd-$T-CX --format preview --tier draft > /tmp/r10/sd-$T-CX.txt 2>&1; echo "EXIT sd-$T-press(part sum $t8 = a4eee659 + the boss's six (hold, flash, state v2, port, red ball, foot line),overlay $ov8,played $X in that order,fresh session,draft) $? $(date -u)" >> $L
node scratch-frames.mjs --frames 12462 --out /tmp/fl/sd-$T-C1 --format preview --tier draft > /tmp/r10/sd-$T-C1.txt 2>&1; echo "EXIT sd-$T-12462(part sum $t8,overlay $ov8,played 12462 alone,fresh session,draft) $? $(date -u)" >> $L
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sd-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sd-$T-added/$f; fi
done < /tmp/r10/sd-$T-changed.txt
rm -f /tmp/r10/sd-$T-notsame.txt; same; echo "EXIT sd-$T-draw-tree-restored-$TIP(all files by hash) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/bq-TX /tmp/fl/sd-$T-CX > /tmp/r10/sd-$T-CX.cmp 2>&1; echo "EXIT sd-$T-press-cmp(tip against part sum $t8 = a4eee659 + the boss's six (hold, flash, state v2, port, red ball, foot line)) $? $(date -u)" >> $L

python3 /tmp/fl/cmpbox.py /tmp/fl/sd-Bs8-CX /tmp/fl/sd-$T-CX > /tmp/r10/sd-$T-CXsum.cmp 2>&1; echo "EXIT sd-$T-press-cmp-sum(sum B of 25 da45d8ef against part sum $t8 = a4eee659 + the boss's six (hold, flash, state v2, port, red ball, foot line)) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/nt1-T1 /tmp/fl/sd-$T-C1 > /tmp/r10/sd-$T-C1.cmp 2>&1; echo "EXIT sd-$T-12462-cmp(tip against part sum $t8) $? $(date -u)" >> $L
