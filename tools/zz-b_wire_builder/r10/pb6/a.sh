L=/tmp/r10/j18.log; R=/tmp/r10/pb6
rm -rf /tmp/fl/pb6
cd /tmp/pbc || exit 1
W=$(md5sum < src/film-order.json | cut -c1-8)
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT pb6-tsc(the base with the entry on played 5334 and the fresh page for the frames after a scene, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/c8s-fight-clock.test.ts tests/wire-film-clock-sets.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT pb6-tests(wiring's five files, the clock's and the film clock's:$(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Test Files ' | tr -s ' ');$(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames 5300,5301 --out /tmp/fl/pb6/pin > $R/pin.txt 2>&1; r=$?
echo "EXIT pb6-pinball-across(head $(git rev-parse --short=8 HEAD), pinball on, entry on played 5334: the film's 5300 and 5301 in ONE run; $(grep -c 'a fresh page' $R/pin.txt) fresh page; $(grep 'lies on' $R/pin.txt | sed 's/scene-frames: //'); sha256 of 5301 $(sha256sum < /tmp/fl/pb6/pin/f005301.png | cut -c1-16), today's 5334 alone and first 4452b4b37fcbe232) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for q in "5307 5340 f2462f455e9c0d3a" "5317 5350 76c3e7eecf601825" "5367 5400 1a5e61ceda63ec7c"; do set -- $q
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $1 --out /tmp/fl/pb6/on$2 > $R/on-$2.txt 2>&1; r=$?
echo "EXIT pb6-on-$2(head $(git rev-parse --short=8 HEAD), pinball on, entry on played 5334: the film's $1, which is today's $2, alone on a fresh page; sha256 $(sha256sum < /tmp/fl/pb6/on$2/f00$1.png | cut -c1-16), today's own $3) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12832,12833,12834 --out /tmp/fl/pb6/fight > $R/fight.txt 2>&1; r=$?
echo "EXIT pb6-fight-across(fight on: the film's 12832, 12833, 12834 in ONE run; $(grep -c 'a fresh page' $R/fight.txt) fresh page; sha256 of 12833 $(sha256sum < /tmp/fl/pb6/fight/f012833.png | cut -c1-16) want 61617d29a4de9925, of 12834 $(sha256sum < /tmp/fl/pb6/fight/f012834.png | cut -c1-16) drawn second on that page, alone 161f36073d8fd04e) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT pb6-status(switch file $(md5sum < src/film-order.json | cut -c1-8) want $W; status: $(git status --short | tr '\n' ' ')) 0 $(date -u)" >> $L
