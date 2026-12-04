L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=Bs6on
I=/tmp/r10/idx-$T.tmp
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
tree=$(GIT_INDEX_FILE=$I $G write-tree); t8=${tree:0:8}
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
have() { (cd /tmp/int && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt; cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; }
have; r=$?; echo "EXIT sum-$T-test-tree-is-$TIP-before $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G diff --name-status $TIP $tree | grep -v "	pipeline/" > /tmp/r10/sum-$T-changed.txt
cd /tmp/int; bad=0
before=$(find src tests tools content config cut -type f | sort | md5sum | cut -c1-8)
while read s f; do
  if [ "$s" = D ]; then mkdir -p /tmp/r10/sum-$T-gone/$(dirname $f); mv $f /tmp/r10/sum-$T-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
done < /tmp/r10/sum-$T-changed.txt
echo "EXIT sum-$T-test-tree-is-the-sum($t8, $(wc -l < /tmp/r10/sum-$T-changed.txt) files changed, the camera's doc file left out) $bad $(date -u)" >> $L
if [ $bad = 0 ]; then
echo "suite-sum-$T-off start $(date -u) tree $t8 film-order $(md5sum < /tmp/int/src/film-order.json)" > /tmp/r10/suite-sum-$T-off.start
npx tsc --noEmit -p . > /tmp/r10/e1/tsc-Bs6on.txt 2>&1; echo "EXIT tsc-sumB-overlay(a4eee659 + the 24 pieces of order Bs6 + overlay ee6472c2, end tree $t8, trial copy, nothing laid) $? $(date -u)" >> $L
for m in was one none; do node /tmp/r10/e1/cutdump.mjs $m /tmp/r10/e1/cut-Bs6on-$m.json > /tmp/r10/e1/cutdump-Bs6on-$m.txt 2>&1; echo "EXIT cutdump-sumB-overlay-$m(end tree $t8, step 1 forced $m by a script outside the tree) $? $(date -u)" >> $L; done
python3 /tmp/r10/e1/cutcmp.py /tmp/r10/e1/cut-Bs6on-was.json /tmp/r10/e1/cut-Bs6on-one.json > /tmp/r10/e1/cmp-Bs6on-was-one.txt 2>&1; echo "EXIT cutcmp-sumB-overlay(was against one) $? $(date -u)" >> $L
python3 /tmp/r10/e1/cutcmp.py /tmp/r10/e1/cut-Bs6on-none.json /tmp/r10/e1/cut-Bs6on-was.json > /tmp/r10/e1/cmp-Bs6on-none-was.txt 2>&1; echo "EXIT cutcmp-sumB-overlay(as the build takes it against was) $? $(date -u)" >> $L
fi
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sum-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sum-$T-added/$f; fi
done < /tmp/r10/sum-$T-changed.txt
have; echo "EXIT sum-$T-test-tree-restored-$TIP $? $(date -u)" >> $L
after=$(cd /tmp/int && find src tests tools content config cut -type f | sort | md5sum | cut -c1-8); echo "EXIT sum-$T-test-tree-no-stray-file(file list before $before, after $after) $([ "$before" = "$after" ] && echo 0 || echo 1) $(date -u)" >> $L
bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-off.txt /tmp/r10/red-sum-$T-off.txt > /dev/null
comm -13 /dev/null /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-new.txt
