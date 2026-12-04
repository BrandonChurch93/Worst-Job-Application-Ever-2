L=/tmp/r10/j18.log; R=/tmp/r10/pb3
rm -rf /tmp/fl/pb3a /tmp/fl/pb3b /tmp/fl/pb3c /tmp/fl/pb3d
cd /tmp/dr || exit 1
cp /tmp/r10/sw/seven-wait-email-tempo.json src/film-order.json; cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames 5290 --out /tmp/fl/pb3a --format preview --tier draft > $R/a.txt 2>&1; r=$?
echo "EXIT pb3-old-again(the OLD tree: Thursday's 5290 alone and first, a second time; sha256 $(sha256sum < /tmp/fl/pb3a/f005290.png | cut -c1-16), the first time f71d3627d2b68f21) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout src/film-order.json; rm -f scratch-frames.mjs
cd /tmp/sf || exit 1
cp src/film-order.json $R/order.keep
python3 - <<'PY'
import json
t=json.load(open('/tmp/r10/sw/seven-wait-email-tempo.json')); o=json.load(open('/tmp/r10/pb3/order.keep'))
t['scenes']=o['scenes']
for k in t['scenes']: t['scenes'][k]['on']=False
json.dump(t,open('/tmp/sf/src/film-order.json','w'),indent=2)
PY
cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames 5290 --out /tmp/fl/pb3b --format preview --tier draft > $R/b.txt 2>&1; r=$?
echo "EXIT pb3-new-off(the scene tree, Thursday's settings, BOTH scenes off: played 5290 alone and first; sha256 $(sha256sum < /tmp/fl/pb3b/f005290.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; cp $R/order.keep src/film-order.json
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames 5301 --out /tmp/fl/pb3c > $R/c.txt 2>&1; r=$?
echo "EXIT pb3-on-again(the scene tree, pinball scene on: the film's 5301 alone and first, a second time; sha256 $(sha256sum < /tmp/fl/pb3c/f005301.png | cut -c1-16), the first time 21275b473f85328a) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames 5411 --out /tmp/fl/pb3d > $R/d.txt 2>&1; r=$?
echo "EXIT pb3-on-5400(the scene tree, pinball scene on, the old page entering on 5290: the film's 5411, which is Thursday's 5400, alone and first; sha256 $(sha256sum < /tmp/fl/pb3d/f005411.png | cut -c1-16), Thursday's 1a5e61ceda63ec7c) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT pb3-status(switch file $(md5sum < src/film-order.json | cut -c1-8) want fe557881; status lines $(git status --short | wc -l) want 3) 0 $(date -u)" >> $L
