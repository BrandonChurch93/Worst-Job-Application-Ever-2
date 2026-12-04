L=/tmp/r10/j18.log
T=laidcap2
J1=pipeline/change002/shell-film-captions.json
J2=pipeline/change002/shell-film-captions-960x540.json
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/dr || exit 1
head=$(git rev-parse --short=8 HEAD); t8=$(git rev-parse HEAD^{tree} | cut -c1-8)
[ "$head" = bd814772 ] && [ -z "$(git status --porcelain)" ]; r=$?; echo "EXIT $T-laid-tree-is-bd814772-and-clean(the tool is run in the laid tree itself, a whole checkout, its pipeline folder its own) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
ln -s /home/user/workspace/wjae/node_modules node_modules
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/r10/$T-run1.txt 2>&1; r1=$?
echo "EXIT $T-list-1920(laid head $head, every switch off: node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes) $r1 $(date -u)" >> $L
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8516-8810 > /tmp/r10/$T-run2.txt 2>&1; r2=$?
echo "EXIT $T-list-960(laid head $head, every switch off: node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8516-8810) $r2 $(date -u)" >> $L
mkdir -p /tmp/r10/cap-lists; cp $J1 $J2 /tmp/r10/cap-lists/
git status --porcelain > /tmp/r10/$T-status.txt
echo "EXIT $T-lists-kept(1920 list md5 $(md5sum < $J1 | cut -c1-8), 960 list md5 $(md5sum < $J2 | cut -c1-8), the head had $(git show HEAD:$J1 | md5sum | cut -c1-8) and $(git show HEAD:$J2 | md5sum | cut -c1-8); files changed in the tree: $(tr '\n' ';' < /tmp/r10/$T-status.txt)) $((r1+r2)) $(date -u)" >> $L
if [ $((r1+r2)) = 0 ]; then
F="tests/b-shell-boss-low-caption.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-row-lane.test.ts tests/b-shell-screen-words.test.ts tests/b-shell-shout-row.test.ts tests/g13-caption-place.test.ts"
npx vitest run $F > /tmp/r10/suite-sum-$T-off.txt 2>&1; echo "EXIT part-$T(laid head $head, tree $t8 with the two kept lists remade by the sky's tool, uncommitted, switches off, files $F) $? $(date -u)" >> $L
bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-off.txt /tmp/r10/red-sum-$T-off.txt > /dev/null
fi
rm -f node_modules
git status --porcelain > /tmp/r10/$T-status-after.txt
echo "EXIT $T-tree-after(changed: $(tr '\n' ';' < /tmp/r10/$T-status-after.txt)) 0 $(date -u)" >> $L
