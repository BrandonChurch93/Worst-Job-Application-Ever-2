L=/tmp/r10/j18.log; R=/tmp/r10/sf1; O=/tmp/fl/sf1
cd /tmp/sf || exit 1
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT sf1-tsc(scene base on 940b6514, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; [ $r = 0 ] || exit 1
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/k-film-cues.test.ts tests/wire-film-clock-sets.test.ts tests/wire-hold-frame.test.ts tests/wire-film-clock.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT sf1-tests(3 new files and 4 old ones that read app.ts or the clock: $(grep -E '^ +Tests ' $R/vt.txt | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
cp /tmp/r10/sw/thursday-plus-fight.json src/film-order.json
cp /tmp/sf-x/scratch-frames.mjs /tmp/sf-x/lens.mjs .
s=$(date +%s); npx vite build > $R/build.txt 2>&1; r=$?
echo "EXIT sf1-build(vite build of the scene base, Thursday's settings drawn by wiring plus the fight scene on) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
if [ $r = 0 ]; then
F=7003,7004,9900,12832,12833,12883
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $F --out $O --format preview --tier draft > $R/draw.txt 2>&1; r=$?
echo "EXIT sf1-draw(frames $F of the film with the fight scene on, draft, 960x540, $(ls $O/*.png 2>/dev/null | wc -l) pictures) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node lens.mjs --frames $F > $R/lens.txt 2> $R/lens.err; r=$?
echo "EXIT sf1-lens(filmState of the same frames, $(wc -l < $R/lens.txt) lines) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
fi
cp /tmp/r10/sf1/film-order.base.json src/film-order.json; rm -f scratch-frames.mjs lens.mjs
echo "EXIT sf1-restored(switch file $(md5sum < src/film-order.json | cut -c1-8), the base's own with the scene entry off) 0 $(date -u)" >> $L
