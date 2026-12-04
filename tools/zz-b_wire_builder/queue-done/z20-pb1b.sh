L=/tmp/r10/j18.log; R=/tmp/r10/pb1
cd /tmp/sf || exit 1
W=$(md5sum < src/film-order.json | cut -c1-8)
rm -rf /tmp/fl/pb1 /tmp/fl/pb1b /tmp/fl/tr1 /tmp/fl/dr1
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT pb1-list(tools/scene-frames.mjs --scene pinball --list: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //'); switch file before $W, after $(md5sum < src/film-order.json | cut -c1-8)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --from 0 --to 12 --step 6 --out /tmp/fl/pb1 --film > $R/span.txt 2>&1; r=$?
echo "EXIT pb1-span(--scene pinball --from 0 --to 12 --step 6 --film: $(ls /tmp/fl/pb1/*.png 2>/dev/null | wc -l) pictures, film $(stat -c %s /tmp/fl/pb1/span.mp4 2>/dev/null) bytes; switch file after it $(md5sum < src/film-order.json | cut -c1-8)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames 5301 --out /tmp/fl/pb1b > $R/after.txt 2>&1; r=$?
echo "EXIT pb1-after(the film's 5301 with the pinball scene on, the first frame the old page takes over on, alone and first in its session; sha256 $(sha256sum < /tmp/fl/pb1b/f005301.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --drop 45 --list > $R/drop-list.txt 2>&1; r=$?
echo "EXIT pb1-drop-list(--scene fight --drop 45 --list: $(grep 'lies on' $R/drop-list.txt | sed 's/scene-frames: //'); clock files changed after it $(git status --short src/scenes/fight/clock | wc -l)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --drop 1,2,3,4,45 --from 44.4 --to 46.1 --step 6 --out /tmp/fl/dr1 --film > $R/drop-span.txt 2>&1; r=$?
echo "EXIT pb1-drop-span(--scene fight --drop 1,2,3,4,45 --from 44.4 --to 46.1 --step 6 --film: $(ls /tmp/fl/dr1/*.png 2>/dev/null | wc -l) pictures; clock files changed after it $(git status --short src/scenes/fight/clock | wc -l)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
T=/home/user/.perplexity/attachments/7e677680def945fe92573b715433fcad/FIGHT-PASS-1_TRACK-ALONE_55-bars_48k_UNHEARD.wav
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from 0 --to 114 --step 6 --out /tmp/fl/tr1 --film --track $T > $R/track.txt 2>&1; r=$?
echo "EXIT pb1-track(--scene fight --from 0 --to 114 --step 6 --film --track: $(ls /tmp/fl/tr1/*.png 2>/dev/null | wc -l) pictures; $(grep 'span.mp4' $R/track.txt | sed 's/scene-frames: //'); streams $(ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 /tmp/fl/tr1/span.mp4 2>/dev/null | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
# the base's tests under the clock's drop of bar 45, then the clock as committed again
cp src/scenes/fight/clock/cut.json $R/cut.keep; cp src/scenes/fight/clock/table.ts $R/table.keep
sed -i 's/"dropped": \[\]/"dropped": [45]/' src/scenes/fight/clock/cut.json; node src/scenes/fight/clock/generate.mjs > $R/gen-drop.txt 2>&1
s=$(date +%s); timeout 600 npx vitest run tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/c8s-fight-clock.test.ts > $R/vt-drop.txt 2>&1; r=$?
echo "EXIT pb1-tests-drop45(the fight base's tests and the keeper's with the clock dropping bar 45: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt-drop.txt | grep -E '^ +Tests ' | tr -s ' '); $(tail -1 $R/gen-drop.txt | cut -c1-120)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
cp $R/cut.keep src/scenes/fight/clock/cut.json; cp $R/table.keep src/scenes/fight/clock/table.ts
echo "EXIT pb1-status(switch file $(md5sum < src/film-order.json | cut -c1-8), want $W; files changed in the tree $(git status --short | wc -l)) 0 $(date -u)" >> $L
cd /tmp/dr || exit 1
cp /tmp/r10/sw/seven-wait-email-tempo.json src/film-order.json
cp /tmp/sf-x/scratch-frames.mjs /tmp/sf-x/lens.mjs .
s=$(date +%s); npx vite build > $R/build-dr.txt 2>&1; r=$?
if [ $r = 0 ]; then
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames 5400 --out /tmp/fl/pb1c --format preview --tier draft > $R/draw-c.txt 2>&1; r=$?
echo "EXIT pb1-control(the OLD tree: Thursday's 5400 alone and first in its session; sha256 $(sha256sum < /tmp/fl/pb1c/f005400.png | cut -c1-16) against the same frame with the pinball scene on $(sha256sum < /tmp/fl/pb1b/f005301.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node lens.mjs --frames 5394,5395,5396,5397,5398,5399,5400,5401,5402 > $R/lens.txt 2>&1; r=$?
echo "EXIT pb1-lens(filmState of Thursday's 5394 to 5402, $(grep -c played $R/lens.txt) lines) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames 5396,5397,5398,5399,5400,5401 --out /tmp/fl/pb1d --format preview --tier draft > $R/draw-d.txt 2>&1; r=$?
echo "EXIT pb1-six(the OLD tree: Thursday's 5396 to 5401 in one session, $(ls /tmp/fl/pb1d/*.png 2>/dev/null | wc -l) pictures) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
fi
git checkout src/film-order.json; rm -f scratch-frames.mjs lens.mjs
echo "EXIT pb1-restored-old(switch file $(md5sum < src/film-order.json | cut -c1-8), status lines $(git status --short | wc -l)) 0 $(date -u)" >> $L
