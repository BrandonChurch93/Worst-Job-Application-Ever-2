L=/tmp/r10/j18.log; R=/tmp/r10/sf2
cd /tmp/sf || exit 1
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT sf2-tsc(scene base, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT sf2-tests(the 3 new files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
cp src/film-order.json $R/film-order.base.json
cp /tmp/r10/sw/thursday-plus-fight.json src/film-order.json
cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); npx vite build > $R/build.txt 2>&1; r=$?
echo "EXIT sf2-build(scene base, Thursday's settings drawn by wiring plus the fight scene on) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
if [ $r = 0 ]; then
s=$(date +%s); timeout 600 node scratch-frames.mjs --frames 12833 --out /tmp/fl/sf2 --format preview --tier draft > $R/draw.txt 2>&1; r=$?
echo "EXIT sf2-draw(frame 12833 of the film with the fight scene on, alone and first in its session, draft, 960x540; sha256 $(sha256sum < /tmp/fl/sf2/f012833.png | cut -c1-16) against Thursday's 12595 drawn first in its session $(sha256sum < /tmp/fl/fixed/f012595.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
fi
cp $R/film-order.base.json src/film-order.json; rm -f scratch-frames.mjs
echo "EXIT sf2-restored(switch file $(md5sum < src/film-order.json | cut -c1-8)) 0 $(date -u)" >> $L
cd /tmp/dr || exit 1
cp /tmp/r10/sw/seven-wait-email-tempo.json src/film-order.json
cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); npx vite build > $R/build-dr.txt 2>&1; r=$?
echo "EXIT sf2-build-old(940b6514 with Thursday's settings drawn by wiring) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
if [ $r = 0 ]; then
s=$(date +%s); timeout 600 node scratch-frames.mjs --frames 7003,7004,9900,12594,12595 --out /tmp/fl/sf2c --format preview --tier draft > $R/draw-c.txt 2>&1; r=$?
echo "EXIT sf2-control(the OLD tree: Thursday's 12595 drawn fifth in a session after 7003,7004,9900,12594; sha256 $(sha256sum < /tmp/fl/sf2c/f012595.png | cut -c1-16) against the same frame drawn first $(sha256sum < /tmp/fl/fixed/f012595.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node scratch-frames.mjs --frames 12595 --out /tmp/fl/sf2h --format hd --tier draft > $R/draw-h.txt 2>&1; r=$?
echo "EXIT sf2-full(Thursday's 12595 at 1920x1080, draft, $(ls /tmp/fl/sf2h/*.png | wc -l) picture) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
fi
git checkout src/film-order.json; rm -f scratch-frames.mjs
echo "EXIT sf2-restored-old(switch file $(md5sum < src/film-order.json | cut -c1-8), status lines $(git status --short | wc -l)) 0 $(date -u)" >> $L
