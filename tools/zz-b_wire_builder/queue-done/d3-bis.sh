L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
cd /tmp/int
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || { echo "EXIT bis-int-not-clean 1 $(date -u)" >> $L; exit 1; }
run() {
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
npx vitest run tests/pinfx.test.ts -t "is the same at every film frame of the pinball scene" > /tmp/r10/bis-$1-pinfx.raw 2>&1; echo "EXIT bis-pinfx($1,seven-and-wait) $? $(date -u)" >> $L
npx vitest run tests/b-shell-seam.test.ts -t "a piece of pinball that starts from the state saved" > /tmp/r10/bis-$1-seam.raw 2>&1; echo "EXIT bis-seam($1,seven-and-wait) $? $(date -u)" >> $L
}
run $TIP
for C in c33d200a 57150dd6 7380374e 6ef8d7ec 89c9f672; do
$G diff --name-status $C $TIP -- src tests tools content config > /tmp/r10/bis-$C.files
while read st f; do if [ "$st" = A ]; then mv $f /tmp/r10/bis-added-$(echo $f | tr / _); else mkdir -p $(dirname $f); $G show $C:$f > $f.tmpx && mv $f.tmpx $f; fi; done < /tmp/r10/bis-$C.files
run $C
while read st f; do if [ "$st" = D ]; then rm -f $f; else $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; fi; done < /tmp/r10/bis-$C.files
done
cp /tmp/r10/sw/off-j23.json src/film-order.json
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
(awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT bis-int-restored-$TIP $? $(date -u)" >> $L
