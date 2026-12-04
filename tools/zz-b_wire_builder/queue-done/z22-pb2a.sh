L=/tmp/r10/j18.log; R=/tmp/r10/pb2
cd /tmp/sf || exit 1
W=$(md5sum < src/film-order.json | cut -c1-8); rm -rf /tmp/fl/pb2a /tmp/fl/pb2c
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT pb2-tsc(the pinball base with the old page entering on played 5290, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/c8s-fight-clock.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT pb2-tests(wiring's 5 files and the keeper's clock test: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT pb2-list(--scene pinball --list: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/'); N=$((E+1))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/pb2a > $R/after.txt 2>&1; r=$?
A=$(sha256sum < $(ls /tmp/fl/pb2a/*.png | head -1) | cut -c1-16)
echo "EXIT pb2-after(the film's $N with the pinball scene on, the first frame the old page takes over on, alone and first in its session; sha256 $A; switch file $(md5sum < src/film-order.json | cut -c1-8) want $W) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
cd /tmp/dr || exit 1
cp /tmp/r10/sw/seven-wait-email-tempo.json src/film-order.json
cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames 5290 --out /tmp/fl/pb2c --format preview --tier draft > $R/draw-c.txt 2>&1; r=$?
echo "EXIT pb2-control(the OLD tree: Thursday's 5290 alone and first in its session; sha256 $(sha256sum < /tmp/fl/pb2c/f005290.png | cut -c1-16) against the same frame with the pinball scene on $A) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout src/film-order.json; rm -f scratch-frames.mjs
echo "EXIT pb2-restored-old(status lines $(git status --short | wc -l)) 0 $(date -u)" >> $L
