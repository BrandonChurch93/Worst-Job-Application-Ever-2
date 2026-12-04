L=/tmp/r10/j18.log; R=/tmp/r10/pbo
cd /tmp/pbc || exit 1
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/pbx-tsc.txt 2>&1; r=$?
echo "EXIT pbx-tsc(pinball base with burstCorporate moved and capStrike new, $H, $(grep -c 'error TS' $R/pbx-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/b-pinball-door-seat.test.ts tests/b-pinball-span3.test.ts tests/b-pinball-take-law.test.ts tests/b-pinball-take.test.ts > $R/pbx-vt.txt 2>&1; r=$?
echo "EXIT pbx-tests(pinball base $H, 4 wire and 4 take test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/pbx-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT pbx-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f) 0 $(date -u)" >> $L
L=/tmp/r10/j18.log; R=/tmp/r10/pbo
rm -rf /tmp/fl/pbz
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT pbz-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
T=0cc15d5d
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list-z.txt 2>&1; r=$?
echo "EXIT pbz-list(base $H with the pinball builder's take of $T merged, the one clock over it: $(grep 'lies on' $R/list-z.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT pbz-starts(the same: $(grep -v 'lies on' $R/list-z.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-600)) $r $(date -u)" >> $L
E=$(grep 'lies on' $R/list-z.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
N=$((E+1+$1-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/pbz/on$1 > $R/onz-$1.txt 2>&1; r=$?
echo "EXIT pbz-on-$1(the same, pinball on: the film's $N, which is today's $1, alone on a fresh page; sha256 $(sha256sum < $(ls /tmp/fl/pbz/on$1/*.png | head -1) | cut -c1-16), today's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
echo "EXIT pbz-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f) 0 $(date -u)" >> $L
