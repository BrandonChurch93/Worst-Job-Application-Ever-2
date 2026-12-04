L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
T=p13n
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
npx vitest run tests/acting-wait.test.ts tests/acting3-holds.test.ts tests/c8s-email-key.test.ts tests/c8s-step1-pile.test.ts tests/c8s-step1-tug-poses.test.ts tests/keyboard.test.ts tests/keys-strike.test.ts tests/keys.test.ts tests/polish-hand.test.ts tests/polish-keys2.test.ts tests/step1-script.test.ts tests/step1.test.ts tests/wire-arrow-one-sample.test.ts > /tmp/r10/suite-sum-$T-off.txt 2>&1; echo "EXIT part-$T(940b6514 = a4eee659 + 36 commits, the settings file ec0b4c22 on = 8c0d9379 less the email key and nothing else, tree $t8, committed cut list as it stands, the tool and the two kept lists as committed; the 13 files of step 1 that hold the 29 more reds of suite g) $? $(date -u)" | tee /tmp/r10/suite-sum-$T-off.exit >> $L
fi
while read s f; do
  if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sum-$T-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sum-$T-added/$f; fi
done < /tmp/r10/sum-$T-changed.txt
have; echo "EXIT sum-$T-test-tree-restored-$TIP $? $(date -u)" >> $L
after=$(cd /tmp/int && find src tests tools content config cut -type f | sort | md5sum | cut -c1-8); echo "EXIT sum-$T-test-tree-no-stray-file(file list before $before, after $after) $([ "$before" = "$after" ] && echo 0 || echo 1) $(date -u)" >> $L
bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-off.txt /tmp/r10/red-sum-$T-off.txt > /dev/null

comm -12 /tmp/r10/red-sum-laid3on-new-vs-Bs16tempo.txt /tmp/r10/red-sum-$T-off.txt > /tmp/r10/red-sum-$T-of29.txt
echo "EXIT part-$T-red-names(red in the 13 files $(wc -l < /tmp/r10/red-sum-$T-off.txt); of the 29 more reds of suite g red here $(wc -l < /tmp/r10/red-sum-$T-of29.txt)) 0 $(date -u)" >> $L
