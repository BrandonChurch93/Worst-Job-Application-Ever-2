L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=laidcap
J1=pipeline/change002/shell-film-captions.json
J2=pipeline/change002/shell-film-captions-960x540.json
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
head=$($G rev-parse --short=8 HEAD); tree=$($G rev-parse HEAD^{tree}); t8=${tree:0:8}
[ -z "$($G status --porcelain)" ] || { echo "EXIT $T-laid-tree-clean 1 $(date -u)" >> $L; exit 1; }
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html $J1 $J2 pipeline/change002/shell-film-captions.mjs | awk '{print $3"  "$4}' > /tmp/r10/want.txt
have() { (cd /tmp/int && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt; cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; }
have; r=$?; echo "EXIT $T-test-tree-is-$TIP-before $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G diff --name-status $TIP $tree | grep -v "	pipeline/change002/camera.md" > /tmp/r10/sum-$T-changed.txt
cd /tmp/int; bad=0
before=$(find src tests tools content config cut -type f | sort | md5sum | cut -c1-8)
while read s f; do
  if [ "$s" = D ]; then mkdir -p /tmp/r10/sum-$T-gone/$(dirname $f); mv $f /tmp/r10/sum-$T-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
done < /tmp/r10/sum-$T-changed.txt
[ "$($G rev-parse $tree:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || bad=1
echo "EXIT $T-test-tree-is-the-laid-sum(head $head, tree $t8, $(wc -l < /tmp/r10/sum-$T-changed.txt) files changed, the camera's doc file left out, film order as committed, every switch off) $bad $(date -u)" >> $L
if [ $bad = 0 ]; then
rm -rf /tmp/r10/dist.keep /tmp/r10/outwork.keep; [ -d dist ] && mv dist /tmp/r10/dist.keep; [ -d out/work ] && cp -r out/work /tmp/r10/outwork.keep
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/r10/$T-run1.txt 2>&1; r1=$?
echo "EXIT $T-list-1920(laid head $head, every switch off: node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes) $r1 $(date -u)" >> $L
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8516-8810 > /tmp/r10/$T-run2.txt 2>&1; r2=$?
echo "EXIT $T-list-960(laid head $head, every switch off: node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8516-8810) $r2 $(date -u)" >> $L
mkdir -p /tmp/r10/cap-lists; cp $J1 $J2 /tmp/r10/cap-lists/
echo "EXIT $T-lists-kept(1920 list md5 $(md5sum < $J1 | cut -c1-8), 960 list md5 $(md5sum < $J2 | cut -c1-8), tip had $(git -C /tmp/dr show $TIP:$J1 | md5sum | cut -c1-8) and $(git -C /tmp/dr show $TIP:$J2 | md5sum | cut -c1-8)) $((r1+r2)) $(date -u)" >> $L
F="tests/b-shell-boss-low-caption.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-row-lane.test.ts tests/b-shell-screen-words.test.ts tests/b-shell-shout-row.test.ts tests/g13-caption-place.test.ts"
npx vitest run $F > /tmp/r10/suite-sum-$T-off.txt 2>&1; echo "EXIT part-$T(laid head $head, tree $t8, the two kept lists remade by the sky's tool, switches off, files $F) $? $(date -u)" >> $L
rm -rf dist; [ -d /tmp/r10/dist.keep ] && mv /tmp/r10/dist.keep dist
fi
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sum-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sum-$T-added/$f; fi
done < /tmp/r10/sum-$T-changed.txt
for f in $J1 $J2; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
have; echo "EXIT $T-test-tree-restored-$TIP(the two lists and the tool file among them) $? $(date -u)" >> $L
after=$(cd /tmp/int && find src tests tools content config cut -type f | sort | md5sum | cut -c1-8); echo "EXIT $T-test-tree-no-stray-file(file list before $before, after $after) $([ "$before" = "$after" ] && echo 0 || echo 1) $(date -u)" >> $L
bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-off.txt /tmp/r10/red-sum-$T-off.txt > /dev/null
