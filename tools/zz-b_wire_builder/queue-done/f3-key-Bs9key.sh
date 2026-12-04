L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=Bs9key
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
node /tmp/r10/e1/cutkey.mjs none /tmp/r10/e1/ck-Bs9key-none.txt > /tmp/r10/e1/ckout-Bs9key-none.txt 2>&1; echo "EXIT cutkey-Bs9key-none(sum B of 26 pieces with the key piece a1e9555f, end tree $t8 with its overlay, step 1 forced none, trial copy, nothing laid) $? $(date -u)" >> $L
node /tmp/r10/e1/cutkey.mjs was /tmp/r10/e1/ck-Bs9key-was.txt > /tmp/r10/e1/ckout-Bs9key-was.txt 2>&1; echo "EXIT cutkey-Bs9key-was(sum B of 26 pieces with the key piece a1e9555f, end tree $t8 with its overlay, step 1 forced was, trial copy, nothing laid) $? $(date -u)" >> $L
node /tmp/r10/e1/cutdump.mjs none /tmp/r10/e1/cut-Bs9key.json > /tmp/r10/e1/cutdump-Bs9key.txt 2>&1; echo "EXIT cutlist-Bs9key(sum B of 26 pieces, end tree $t8 with its overlay, as the build takes it, trial copy, nothing laid) $? $(date -u)" >> $L
cd /tmp/r10/e1; a=$(md5sum < ck-Bs9on-none.txt | cut -c1-32); b=$(md5sum < ck-Bs9on-was.txt | cut -c1-32); c=$(md5sum < ck-Bs9on-one.txt | cut -c1-32); d=$(md5sum < ck-Bs9key-none.txt | cut -c1-32); e=$(md5sum < ck-Bs9key-was.txt | cut -c1-32)
echo "no key none $a; no key was $b; no key one $c; key none $d; key was $e" > /tmp/r10/e1/ck-Bs9-md5.txt
[ "$a" = "$b" ] && [ "$d" = "$c" ] && [ "$e" = "$b" ] && [ "$a" != "$c" ]; echo "EXIT cutkey-Bs9-pairs(no key as built = forced was; key as built = forced one of the keyless; key and forced was = was; was unlike one) $? $(date -u)" >> $L
python3 /tmp/r10/e1/cutunit.py /tmp/r10/e1/cut-Bs9on.json /tmp/r10/e1/cut-Bs9key.json step1 no-key key-one > /tmp/r10/e1/cmp-Bs9-key.txt 2>&1; echo "EXIT cutcmp-Bs9-step1Email(sum B of 26 with overlay ee6472c2 against overlay 54bb637c; 0 = length equal and nothing outside step 1 moved) $? $(date -u)" >> $L
cd /tmp/int

fi
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sum-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sum-$T-added/$f; fi
done < /tmp/r10/sum-$T-changed.txt
have; echo "EXIT sum-$T-test-tree-restored-$TIP $? $(date -u)" >> $L
after=$(cd /tmp/int && find src tests tools content config cut -type f | sort | md5sum | cut -c1-8); echo "EXIT sum-$T-test-tree-no-stray-file(file list before $before, after $after) $([ "$before" = "$after" ] && echo 0 || echo 1) $(date -u)" >> $L
bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-off.txt /tmp/r10/red-sum-$T-off.txt > /dev/null
comm -13 /dev/null /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-new.txt
