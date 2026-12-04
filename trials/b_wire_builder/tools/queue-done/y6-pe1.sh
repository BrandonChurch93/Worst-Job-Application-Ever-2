L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=pe1
I=/tmp/r10/idx-$T.tmp
X=2358,2362,2370,2810,2814,3474,3478,3836,3840,6292,6306,6320,12946,12960,13564
H=src/capture/showcase.ts
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
tree=$(GIT_INDEX_FILE=$I $G write-tree); t8=${tree:0:8}
cd /tmp/j16on
git ls-tree -r --name-only $TIP -- src tools content > /tmp/r10/sd-$T-files.txt
same() { ok=0; while read f; do [ -f "$f" ] && [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { ok=1; echo "$f" >> /tmp/r10/sd-$T-notsame.txt; }; done < /tmp/r10/sd-$T-files.txt; return $ok; }
rm -f /tmp/r10/sd-$T-notsame.txt; same; r=$?; echo "EXIT sd-$T-draw-tree-is-$TIP(all files of src,tools,content by hash) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G diff --name-status $TIP $tree -- src tools content > /tmp/r10/sd-$T-changed.txt
bad=0
while read s f; do
  if [ "$s" = D ]; then mkdir -p /tmp/r10/sd-$T-gone/$(dirname $f); mv $f /tmp/r10/sd-$T-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
done < /tmp/r10/sd-$T-changed.txt
echo "EXIT sd-$T-draw-tree-is-the-sum($t8, $(wc -l < /tmp/r10/sd-$T-changed.txt) files of src,tools,content changed) $bad $(date -u)" >> $L
if [ $bad = 0 ]; then
for W in T:/tmp/r10/sw/seven-wait-email-tempo.json S:/tmp/r10/sw/row4-spaced.json; do
  w=${W%%:*}; OV=${W#*:}; ov8=$(md5sum < $OV | cut -c1-8)
  rm -rf /tmp/fl/sd-$T-$w
  cp $OV src/film-order.json
  node scratch-frames.mjs --frames $X --out /tmp/fl/sd-$T-$w --format preview --tier draft > /tmp/r10/sd-$T-$w.txt 2>&1; echo "EXIT sd-$T-$w(sum $t8 = the laid head bd814772, a copy of Thursday's settings, way $w, overlay $ov8, played $X in that order, fresh session, draft) $? $(date -u)" >> $L
done
fi
cp /tmp/r10/sw/off-j23.json src/film-order.json
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sd-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sd-$T-added/$f; fi
done < /tmp/r10/sd-$T-changed.txt
rm -f /tmp/r10/sd-$T-notsame.txt; same; echo "EXIT sd-$T-draw-tree-restored-$TIP(all files by hash) $? $(date -u)" >> $L

python3 /tmp/r10/rowcmp.py pe1 eleven 2358,2362,2370,2810,2814,3474,3478,3836,3840,6292,6306,6320,12946,12960,13564 >> /tmp/r10/rowcmp-pe1.log 2>&1; echo "EXIT sd-pe1-compare-and-delete(15 pairs) $? $(date -u)" >> $L
