L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=$(cat /tmp/fl/held/c0.tip); TAG=$(cat /tmp/fl/held/c0.tag)
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
[ "$($G rev-parse --short=8 HEAD)" = $TIP ] && [ -z "$($G status --porcelain)" ]; r=$?; echo "EXIT $TAG-head-is-$TIP-and-clean $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
for T in /tmp/int /tmp/j16on; do
  $G ls-tree -r $TIP -- src tests tools content config cut package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
  (cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
  cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; r=$?; echo "EXIT $TAG-same-$T-$TIP $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
done
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-$TAG.txt 2>&1; echo "EXIT tsc-$TAG($TIP) $? $(date -u)" >> $L
cd /tmp/j16on || exit 1
mkdir -p /tmp/r10/cut-$TAG-off /tmp/r10/cut-$TAG-on
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node tools/cut.mjs > /tmp/r10/cut-$TAG-on.txt 2>&1; echo "EXIT cut-$TAG-on($TIP,seven-and-wait) $? $(date -u)" >> $L
cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-$TAG-on/
node scratch-cues.mjs > /tmp/r10/cues-$TAG.txt 2>&1; echo "EXIT cues-$TAG($TIP,seven-and-wait) $? $(date -u)" >> $L
node scratch-units.mjs > /tmp/r10/units-$TAG.txt 2>&1; echo "EXIT units-$TAG($TIP,seven-and-wait) $? $(date -u)" >> $L
node scratch-push.mjs > /tmp/r10/push-$TAG.txt 2>&1; echo "EXIT push-$TAG($TIP,seven-and-wait) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
node tools/cut.mjs > /tmp/r10/cut-$TAG-off.txt 2>&1; echo "EXIT cut-$TAG-off($TIP) $? $(date -u)" >> $L
cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cut-$TAG-off/
for f in cut/CUTLIST.json cut/CUES.md cut/SHOTS.md; do $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in cut/CUTLIST.json cut/CUES.md cut/SHOTS.md src/film-order.json; do [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT $TAG-j16on-restored $ok $(date -u)" >> $L
md5sum /tmp/r10/cut-$TAG-off/* /tmp/r10/cut-$TAG-on/* > /tmp/r10/cut-$TAG.md5
cd /tmp/int && node /tmp/fl/live-same.mjs > /tmp/r10/step3-$TAG.txt 2>&1; echo "EXIT step3-$TAG($TIP) $? $(date -u)" >> $L
cd /tmp/j16on || exit 1
A=6,15,24,27.5,30,33,36,38,41,45,50
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-$TAG --format preview > /tmp/r10/live-$TAG.txt 2>&1; echo "EXIT live-$TAG-off($TIP) $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/live-j23 /tmp/fl/live-$TAG > /tmp/r10/live-$TAG.cmp 2>&1; echo "EXIT live-$TAG-off-cmp $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-kept-j23.json src/film-order.json
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-$TAG-seven --format preview > /tmp/r10/live-$TAG-seven.txt 2>&1; echo "EXIT live-$TAG-seven($TIP) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
python3 /tmp/fl/cmpdir.py /tmp/fl/live-j23-seven /tmp/fl/live-$TAG-seven > /tmp/r10/live-$TAG-seven.cmp 2>&1; echo "EXIT live-$TAG-seven-cmp $? $(date -u)" >> $L
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT $TAG-live-restored $? $(date -u)" >> $L
