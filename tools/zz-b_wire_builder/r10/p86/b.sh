L=/tmp/r10/j18.log; R=/tmp/r10/p87
rm -rf /tmp/fl/p87
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p87-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p87-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
echo "EXIT p87-file($H: sha256 of src/table/real/lights/pinfx.ts $(sha256sum < src/table/real/lights/pinfx.ts | cut -c1-64); on 8fdcbd99 $(git show 8fdcbd99:src/table/real/lights/pinfx.ts | sha256sum | cut -c1-64); files that differ from 8fdcbd99 outside src/scenes/pinball and tests: $(git diff --name-only 8fdcbd99 HEAD -- . ':!src/scenes/pinball' ':!tests' | tr '\n' ' ')) 0 $(date -u)" >> $L
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p87-tsc(pinball base with holdJolt, the stand-in clock for span 5 from 876 (T74), span 4 on pin_s04 frames, pin_s05 second list, panesOut, two switches , heldOn, heldOff, windUp and the effects helper's 10b041ca, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/b-pinball-door-seat.test.ts tests/b-pinball-span3.test.ts tests/b-pinball-span4.test.ts tests/b-pinball-take-law.test.ts tests/b-pinball-take.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT p87-tests(pinball base $H, 4 wire and 5 take test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT p87-list(base $H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p87-starts(the same: $(grep -v 'lies on\|INEFFECTIVE' $R/list.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-600)) $r $(date -u)" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
N=$((E+1+$1-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/p87/on$1 > $R/on-$1.txt 2>&1; r=$?
echo "EXIT p87-on-$1(base $H, pinball on: the film's $N, which is Thursday's $1, alone on a fresh page; sha256 $(sha256sum < $(ls /tmp/fl/p87/on$1/*.png | head -1) | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
[ "$(md5sum < src/film-order.json | cut -c1-8)" = ebb1e54f ] || { echo "EXIT p87-stop(the switch file is not as committed after the on draws) 1 $(date -u)" >> $L; exit 1; }
python3 - <<'PY'
import json
t=json.load(open('/tmp/pbc/tools/scenes/thursday.json')); o=json.load(open('/tmp/pbc/src/film-order.json'))
t['scenes']=o['scenes']
for k in t['scenes']: t['scenes'][k]['on']=False
json.dump(t,open('/tmp/pbc/src/film-order.json','w'),indent=2)
PY
cp /tmp/sf-x/scratch-frames.mjs .
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $1 --out /tmp/fl/p87/off$1 --format preview --tier draft > $R/off-$1.txt 2>&1; r=$?
echo "EXIT p87-off-$1(base $H, Thursday's settings 8c0d9379, BOTH scenes off: played $1 alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p87/off$1/f00$1.png | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p87-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f, head $(git rev-parse --short=8 HEAD)) 0 $(date -u)" >> $L
