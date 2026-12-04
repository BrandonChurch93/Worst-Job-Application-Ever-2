L=/tmp/r10/j18.log; R=/tmp/r10/wk1
rm -rf /tmp/fl/wk1
cd /tmp/sf || exit 1
[ "$(git status --short | wc -l)" = 0 ] || { echo "EXIT wk1-stop(the tree is not clean) 1 $(date -u)" >> $L; exit 1; }
cp src/film-order.json $R/order.keep
python3 - <<'PY'
import json
t=json.load(open('/tmp/r10/sw/seven-wait-email-tempo.json')); o=json.load(open('/tmp/r10/wk1/order.keep'))
t['scenes']=o['scenes']
for k in t['scenes']: t['scenes'][k]['on']=False
json.dump(t,open('/tmp/sf/src/film-order.json','w'),indent=2)
PY
cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); timeout 1200 node scratch-frames.mjs --frames 12582,12583,12584,12585,12586,12587,12588,12589,12590,12591,12592,12593,12594,12595,12596 --out /tmp/fl/wk1/span --format preview --tier draft > $R/span.txt 2>&1; r=$?
echo "EXIT wk1-span(Thursday's settings, BOTH scenes off, head $(git rev-parse --short=8 HEAD): played 12582 to 12596 in ONE session, $(ls /tmp/fl/wk1/span/*.png | wc -l) pictures; sha256 of 12595 $(sha256sum < /tmp/fl/wk1/span/f012595.png | cut -c1-16), of 12596 $(sha256sum < /tmp/fl/wk1/span/f012596.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for p in 12595 12596; do
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $p --out /tmp/fl/wk1/alone$p --format preview --tier draft > $R/alone-$p.txt 2>&1; r=$?
echo "EXIT wk1-alone-$p(the same, played $p alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/wk1/alone$p/f0$p.png | cut -c1-16); in the one span $(sha256sum < /tmp/fl/wk1/span/f0$p.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
python3 - > $R/diff.txt 2>&1 <<'PY'
from PIL import Image, ImageChops
import numpy as np
for p in (12595,12596):
    a=np.asarray(Image.open(f'/tmp/fl/wk1/span/f0{p}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/fl/wk1/alone{p}/f0{p}.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2); print(p,'pixels that differ',int((d>0).sum()),'largest step',int(d.max()))
PY
echo "EXIT wk1-diff($(tr '\n' ';' < $R/diff.txt)) 0 $(date -u)" >> $L
rm -f scratch-frames.mjs; git checkout src/film-order.json
echo "EXIT wk1-status(switch file back $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee; status lines $(git status --short | wc -l)) 0 $(date -u)" >> $L
