L=/tmp/r10/j18.log; R=/tmp/r10/p95r
rm -rf /tmp/fl/p95r
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p95r-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p95r-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
echo "EXIT p95r-file($H: sha256 of src/table/real/lights/pinfx.ts $(sha256sum < src/table/real/lights/pinfx.ts | cut -c1-64); on 8fdcbd99 $(git show 8fdcbd99:src/table/real/lights/pinfx.ts | sha256sum | cut -c1-64); files that differ from 8fdcbd99 outside src/scenes/pinball and tests: $(git diff --name-only 8fdcbd99 HEAD -- . ':!src/scenes/pinball' ':!tests' | tr '\n' ' ')) 0 $(date -u)" >> $L
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p95r-tsc(the ONE lay of 6:55 on ae31344c, 13 owners as files: the 678 clock 2768b425, lens babee23c, lights 41334269, pay-out 6907a007, effects ede01c66, parts ef317da4, pin_pose_1 3fdc2d6d with both late lens files, pin_pose_2 ab00dc70, cells 035ed31e 36e7d405 5e941026 507819f8 6a1fe199, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-film-clock-sets.test.ts $(ls tests/*pinball*.test.ts | tr "\n" " ") > $R/vt.txt 2>&1; r=$?
echo "EXIT p95r-tests(pinball base $H, every pinball test file and two wire files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT p95r-list(base $H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p95r-starts(the same: $(grep -v 'lies on\|INEFFECTIVE' $R/list.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-600)) $r $(date -u)" >> $L
s=$(date +%s); F=$(python3 -c "
import json;f=json.load(open('src/scenes/pinball/take.json'))['frames'];print(','.join(str(3516+f[k]) for k in ['s01','s02','houseSlam','houseLeaf','houseOut','click1','bank.1','s04','signHit','steelHit','s05','rampOn','windowsRoof','drainIn'])+','+str(3516+f['out']-1))"); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $F --out /tmp/fl/p95r/scene > $R/scene.txt 2>&1; r=$?
echo "EXIT p95r-scene(base $H, 15 frames of the scene by the take's names, film $F: $(ls /tmp/fl/p95r/scene/*.png 2>/dev/null | wc -l) pictures drawn; errors in the log $(grep -ci 'error\|no frame called' $R/scene.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
N=$((E+1+$1-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/p95r/on$1 > $R/on-$1.txt 2>&1; r=$?
echo "EXIT p95r-on-$1(base $H, pinball on: the film's $N, which is Thursday's $1, alone on a fresh page; sha256 $(sha256sum < $(ls /tmp/fl/p95r/on$1/*.png | head -1) | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
[ "$(md5sum < src/film-order.json | cut -c1-8)" = ebb1e54f ] || { echo "EXIT p95r-stop(the switch file is not as committed after the on draws) 1 $(date -u)" >> $L; exit 1; }
python3 - <<'PY'
import json
t=json.load(open('/tmp/pbc/tools/scenes/thursday.json')); o=json.load(open('/tmp/pbc/src/film-order.json'))
t['scenes']=o['scenes']
for k in t['scenes']: t['scenes'][k]['on']=False
json.dump(t,open('/tmp/pbc/src/film-order.json','w'),indent=2)
PY
cp /tmp/sf-x/scratch-frames.mjs .
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $1 --out /tmp/fl/p95r/off$1 --format preview --tier draft > $R/off-$1.txt 2>&1; r=$?
echo "EXIT p95r-off-$1(base $H, Thursday's settings 8c0d9379, BOTH scenes off: played $1 alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p95r/off$1/f00$1.png | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p95r-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f, head $(git rev-parse --short=8 HEAD)) 0 $(date -u)" >> $L
