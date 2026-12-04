L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=laidcut
OV=/tmp/r10/sw/seven-wait-email-tempo.json
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
head=$($G rev-parse --short=8 HEAD); tree=$($G rev-parse HEAD^{tree}); t8=${tree:0:8}; ov8=$(md5sum < $OV | cut -c1-8)
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
have() { (cd /tmp/int && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt; cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; }
have; r=$?; echo "EXIT $T-test-tree-is-$TIP-before $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
$G diff --name-status $TIP $tree | grep -v "	pipeline/" > /tmp/r10/sum-$T-changed.txt
cd /tmp/int; bad=0
before=$(find src tests tools content config cut -type f | sort | md5sum | cut -c1-8)
while read s f; do
  if [ "$s" = D ]; then mkdir -p /tmp/r10/sum-$T-gone/$(dirname $f); mv $f /tmp/r10/sum-$T-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
done < /tmp/r10/sum-$T-changed.txt
echo "EXIT $T-test-tree-is-the-laid-sum(head $head, tree $t8, $(wc -l < /tmp/r10/sum-$T-changed.txt) files changed, pipeline left out) $bad $(date -u)" >> $L
if [ $bad = 0 ]; then
cp $OV src/film-order.json
mkdir -p /tmp/r10/e2
node /tmp/r10/e1/cutdump.mjs none /tmp/r10/e2/cut-$head-$ov8.json > /tmp/r10/e2/cutdump-$head-$ov8.txt 2>&1; echo "EXIT cutlist-laid(laid head $head, tree $t8, overlay $ov8 as the build takes it: $(tail -1 /tmp/r10/e2/cutdump-$head-$ov8.txt | cut -c1-160)) $? $(date -u)" >> $L
$G show $TIP:src/film-order.json > src/film-order.json
fi
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sum-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sum-$T-added/$f; fi
done < /tmp/r10/sum-$T-changed.txt
have; echo "EXIT $T-test-tree-restored-$TIP $? $(date -u)" >> $L
after=$(cd /tmp/int && find src tests tools content config cut -type f | sort | md5sum | cut -c1-8); echo "EXIT $T-test-tree-no-stray-file(file list before $before, after $after) $([ "$before" = "$after" ] && echo 0 || echo 1) $(date -u)" >> $L
