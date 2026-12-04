L=/tmp/r10/j18.log; R=/tmp/r10/jn1
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
rm -rf /tmp/fl/jn1 /tmp/fl/jn1d
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT jn1-tsc(the join $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/c8s-fight-clock.test.ts tests/c8w-fight-wreck-kit.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT jn1-tests(the join $H, wiring's five, the clock's and the builders' eight test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Test Files ' | tr -s ' ');$(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --list > $R/list.txt 2>&1; r=$?
echo "EXIT jn1-list(the join $H, --scene fight --list: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --from 0 --to 5828 --step 240 --out /tmp/fl/jn1 --film > $R/span.txt 2>&1; r=$?
echo "EXIT jn1-span(the join $H, --scene fight --from 0 --to 5828 --step 240 --film: $(ls /tmp/fl/jn1/*.png 2>/dev/null | wc -l) pictures, film $(stat -c %s /tmp/fl/jn1/span.mp4 2>/dev/null) bytes; switch file $(md5sum < src/film-order.json | cut -c1-8) want $W) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --drop 1,2,3,4,45 --from 43.1 --to 47.1 --step 40 --out /tmp/fl/jn1d --film > $R/drop.txt 2>&1; r=$?
echo "EXIT jn1-drop(the join $H, --drop 1,2,3,4,45 --from 43.1 --to 47.1 --step 40 --film: $(ls /tmp/fl/jn1d/*.png 2>/dev/null | wc -l) pictures; $(grep 'lies on' $R/drop.txt | sed 's/scene-frames: //'); files changed in the tree after it $(git status --short | wc -l)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
