L=/tmp/r10/j18.log; R=/tmp/r10/sk1
rm -rf /tmp/fl/sk1
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT sk1-tsc(trial $H = the join 30b53f3e with the sky's 1844b669, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-film-clock-sets.test.ts tests/fight-sky.test.ts tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT sk1-tests(trial $H, the film clock's sets, the sky's, wiring's three of the fight: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/sk1/on$f > $R/gate-$f.txt 2>&1; r=$?
echo "EXIT sk1-on-$f(trial $H, the fight scene ON: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/sk1/on$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
for t in /tmp/jn /tmp/sf; do cd $t || exit 1
cp src/film-order.json $R/order.$(basename $t)
T=$t python3 - <<'PY'
import json,os
t=json.load(open('/tmp/r10/sw/seven-wait-email-tempo.json')); p=os.environ['T']+'/src/film-order.json'; o=json.load(open(p))
t['scenes']=o['scenes']
for k in t['scenes']: t['scenes'][k]['on']=False
json.dump(t,open(p,'w'),indent=2)
PY
cp /tmp/sf-x/scratch-frames.mjs .
for p in 8774 8810 9300; do
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $p --out /tmp/fl/sk1/off-$(basename $t)-$p --format preview --tier draft > $R/off-$(basename $t)-$p.txt 2>&1; r=$?
echo "EXIT sk1-off-$(basename $t)-$p(tree $t at $(git rev-parse --short=8 HEAD), Thursday's settings, BOTH scenes off: played $p alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/sk1/off-$(basename $t)-$p/f00$p.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout src/film-order.json
done
echo "EXIT sk1-status(join tree status lines $(git -C /tmp/jn status --short | wc -l), switch file there $(md5sum < /tmp/jn/src/film-order.json | cut -c1-8) want $W; base tree status lines $(git -C /tmp/sf status --short | wc -l)) 0 $(date -u)" >> $L
