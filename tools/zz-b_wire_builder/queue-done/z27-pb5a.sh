L=/tmp/r10/j18.log; R=/tmp/r10/pb5
rm -rf /tmp/fl/pb5
cd /tmp/sf || exit 1
grep -q '"until": 7066' src/film-order.json || { echo "EXIT pb5-stop(the switch file is not as left: $(md5sum < src/film-order.json | cut -c1-8)) 1 $(date -u)" >> $L; exit 1; }
sed -i 's/"until": 7066/"until": 7110/' src/film-order.json
cp src/film-order.json $R/order.keep
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT pb5-list(the old page entering on played 5334, until 7110: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for p in 5334 5340 5350 5400; do
N=$((E+1+p-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/pb5/on$p > $R/on-$p.txt 2>&1; r=$?
echo "EXIT pb5-on-$p(pinball scene on, the old page entering on played 5334: the film's $N, which is Thursday's $p, alone and first; sha256 $(sha256sum < $(ls /tmp/fl/pb5/on$p/*.png | head -1) | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
python3 - <<'PY'
import json
t=json.load(open('/tmp/r10/sw/seven-wait-email-tempo.json')); o=json.load(open('/tmp/r10/pb5/order.keep'))
t['scenes']=o['scenes']
for k in t['scenes']: t['scenes'][k]['on']=False
json.dump(t,open('/tmp/sf/src/film-order.json','w'),indent=2)
PY
cp /tmp/sf-x/scratch-frames.mjs .
for p in 5334 5340 5350 5400; do
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $p --out /tmp/fl/pb5/off$p --format preview --tier draft > $R/off-$p.txt 2>&1; r=$?
echo "EXIT pb5-off-$p(the same tree, Thursday's settings, BOTH scenes off: played $p alone and first; sha256 $(sha256sum < /tmp/fl/pb5/off$p/f00$p.png | cut -c1-16) against the scene on $(sha256sum < $(ls /tmp/fl/pb5/on$p/*.png | head -1) | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout src/film-order.json
echo "EXIT pb5-status(switch file back as committed $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee; status: $(git status --short | tr '\n' ' ')) 0 $(date -u)" >> $L
