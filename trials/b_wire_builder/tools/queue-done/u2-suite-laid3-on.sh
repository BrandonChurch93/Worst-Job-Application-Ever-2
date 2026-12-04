L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=laid3on
I=/tmp/r10/idx-$T.tmp
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
tree=$(GIT_INDEX_FILE=$I $G write-tree); t8=${tree:0:8}
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
have() { (cd /tmp/int && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt; cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; }
have; r=$?; echo "EXIT sum-$T-test-tree-is-$TIP-before $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G diff --name-status $TIP $tree | grep -v "	pipeline/change002/camera.md" > /tmp/r10/sum-$T-changed.txt
cd /tmp/int; bad=0
before=$(find src tests tools content config cut -type f | sort | md5sum | cut -c1-8)
while read s f; do
  if [ "$s" = D ]; then mkdir -p /tmp/r10/sum-$T-gone/$(dirname $f); mv $f /tmp/r10/sum-$T-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
done < /tmp/r10/sum-$T-changed.txt
echo "EXIT sum-$T-test-tree-is-the-sum($t8, $(wc -l < /tmp/r10/sum-$T-changed.txt) files changed, the camera's doc file left out) $bad $(date -u)" >> $L
if [ $bad = 0 ]; then
echo "suite-sum-$T-off start $(date -u) tree $t8 film-order $(md5sum < /tmp/int/src/film-order.json)" > /tmp/r10/suite-sum-$T-off.start
npx vitest run > /tmp/r10/suite-sum-$T-off.txt 2>&1; echo "EXIT suite-sum-$T-off(the LAID head 940b6514 = a4eee659 + 36 commits, with Thursday's overlay 8c0d9379 ON in src/film-order.json (the seven switches, the wait, step1Email one, pinballTempo on, 0.7 seconds), tree $t8, committed cut list as it stands, the tool and the two kept lists as committed in the test tree) $? $(date -u)" | tee /tmp/r10/suite-sum-$T-off.exit >> $L
fi
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sum-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sum-$T-added/$f; fi
done < /tmp/r10/sum-$T-changed.txt
have; echo "EXIT sum-$T-test-tree-restored-$TIP $? $(date -u)" >> $L
after=$(cd /tmp/int && find src tests tools content config cut -type f | sort | md5sum | cut -c1-8); echo "EXIT sum-$T-test-tree-no-stray-file(file list before $before, after $after) $([ "$before" = "$after" ] && echo 0 || echo 1) $(date -u)" >> $L
bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-off.txt /tmp/r10/red-sum-$T-off.txt > /dev/null
comm -13 /tmp/r10/red-six-on.txt /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-new.txt
comm -23 /tmp/r10/red-six-on.txt /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-gone.txt
echo "EXIT sum-$T-red-names(red $(wc -l < /tmp/r10/red-sum-$T-off.txt), not red on the tip with tonight's overlay $(wc -l < /tmp/r10/red-sum-$T-new.txt), red on the tip with the overlay and not here $(wc -l < /tmp/r10/red-sum-$T-gone.txt)) 0 $(date -u)" >> $L
comm -13 /tmp/r10/red-sum-Bs16tempo-off.txt /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-new-vs-Bs16tempo.txt
comm -23 /tmp/r10/red-sum-Bs16tempo-off.txt /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-gone-vs-Bs16tempo.txt
echo "EXIT sum-$T-red-names-vs-trial-B32-tempo(red $(wc -l < /tmp/r10/red-sum-$T-off.txt); red here and not on trial B of 32 with the slow run key (211) $(wc -l < /tmp/r10/red-sum-$T-new-vs-Bs16tempo.txt); red there and not here $(wc -l < /tmp/r10/red-sum-$T-gone-vs-Bs16tempo.txt)) 0 $(date -u)" >> $L
