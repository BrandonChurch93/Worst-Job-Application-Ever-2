L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
cd /tmp/int
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || { echo "EXIT bis2-int-not-clean 1 $(date -u)" >> $L; exit 1; }
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
PINFX_WAS=1 npx vitest run tests/pinfx.test.ts -t "is the same at every film frame of the pinball scene" > /tmp/r10/pinfx-was-on.raw 2>&1; echo "EXIT pinfx-was($TIP,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-kept-j23.json src/film-order.json
npx vitest run tests/b-shell-seam.test.ts -t "a piece of pinball that starts from the state saved" > /tmp/r10/bis2-tip-nowait-seam.raw 2>&1; echo "EXIT bis2-seam($TIP,seven-kept-no-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
for C in 92559605 525a0343 2db9a8e9; do
$G diff --name-status $C $TIP -- src tests tools content config > /tmp/r10/bis2-$C.files
while read st f; do if [ "$st" = A ]; then mkdir -p /tmp/r10/bis2-added/$(dirname $f); mv $f /tmp/r10/bis2-added/$f; else mkdir -p $(dirname $f); $G show $C:$f > $f.tmpx && mv $f.tmpx $f; fi; done < /tmp/r10/bis2-$C.files
$G show $C:src/film-order.json | python3 -c "
import json,sys
j=json.load(sys.stdin)
j['cutStep2']=True; j['opening']='light'; j['pinballRest']['view']='near'
for k in ['vacuumCut','fightLong','verifyRest','powerUp']: j[k]['on']=True
json.dump(j,open('src/film-order.json','w'),indent=2)"
md5sum src/film-order.json > /tmp/r10/bis2-$C.overlay.md5
npx vitest run tests/b-shell-seam.test.ts -t "a piece of pinball that starts from the state saved" > /tmp/r10/bis2-$C-seam.raw 2>&1; echo "EXIT bis2-seam($C,its-own-entry-with-seven-on) $? $(date -u)" >> $L
while read st f; do if [ "$st" = D ]; then rm -f $f; else $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; fi; done < /tmp/r10/bis2-$C.files
done
cp /tmp/r10/sw/off-j23.json src/film-order.json
$G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
(awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT bis2-int-restored-$TIP $? $(date -u)" >> $L
