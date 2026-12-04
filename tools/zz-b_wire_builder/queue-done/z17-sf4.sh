L=/tmp/r10/j18.log; R=/tmp/r10/sf4
cd /tmp/sf || exit 1
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT sf4-tsc(scene base over the keeper's clock, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
node src/scenes/fight/clock/generate.mjs --check > $R/gen.txt 2>&1; r=$?
echo "EXIT sf4-clock-check($(tail -1 $R/gen.txt | cut -c1-160)) $r $(date -u)" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/c8s-fight-clock.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT sf4-tests(wiring's 3 new files and the keeper's clock test: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --list > $R/list.txt 2>&1; r=$?
echo "EXIT sf4-list(tools/scene-frames.mjs --scene fight --list, $(grep -c 'scene-frames:' $R/list.txt) lines; switch file after it $(md5sum < src/film-order.json | cut -c1-8)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -rf /tmp/fl/sf4 /tmp/fl/sf4b
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from 0 --to 12 --step 4 --out /tmp/fl/sf4 --film > $R/span.txt 2>&1; r=$?
echo "EXIT sf4-span(--scene fight --from 0 --to 12 --step 4 --film: $(ls /tmp/fl/sf4/*.png 2>/dev/null | wc -l) pictures, film $(stat -c %s /tmp/fl/sf4/span.mp4 2>/dev/null) bytes; switch file after it $(md5sum < src/film-order.json | cut -c1-8)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --film-frames 12832,12833 --out /tmp/fl/sf4b > $R/ff.txt 2>&1; r=$?
echo "EXIT sf4-after-scene(the film's 12833 drawn second in a session, after ONE frame of the scene, 12832; sha256 $(sha256sum < /tmp/fl/sf4b/f012833.png | cut -c1-16) against drawn first 61617d29a4de9925) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT sf4-status(switch file $(md5sum < src/film-order.json | cut -c1-8), want e9fb0ed8) 0 $(date -u)" >> $L
