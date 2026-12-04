L=/tmp/r10/j18.log; R=/tmp/r10/p96x
rm -rf /tmp/fl/p96x
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p96x-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p96x-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
echo "EXIT p96x-file($H: sha256 of src/table/real/lights/pinfx.ts $(sha256sum < src/table/real/lights/pinfx.ts | cut -c1-64); on 8fdcbd99 $(git show 8fdcbd99:src/table/real/lights/pinfx.ts | sha256sum | cut -c1-64); files that differ from 8fdcbd99 outside src/scenes/pinball and tests: $(git diff --name-only 8fdcbd99 HEAD -- . ':!src/scenes/pinball' ':!tests' | tr '\n' ' ')) 0 $(date -u)" >> $L
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p96x-tsc(THE 694 LAY on 16b787e7, one commit of wiring's per owner, files only: builder 8996abc2, pin_s01 77bda22e, pin_lens 4c86d848, pin_s05 0553fb20, effects a4836dae, parts f77a1249, pin_s04 6d7e52d2, pin_pose_1 be55d70d, pin_s02 b591aa70; the pay-out as in the last lay, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-film-clock-sets.test.ts $(ls tests/*pinball*.test.ts | tr "\n" " ") > $R/vt.txt 2>&1; r=$?
echo "EXIT p96x-tests(pinball base $H, every pinball test file and two wire files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT p96x-list(base $H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p96x-starts(the same: $(grep -v 'lies on\|INEFFECTIVE' $R/list.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-600)) $r $(date -u)" >> $L
s=$(date +%s); F=$(python3 -c "
import json;f=json.load(open('src/scenes/pinball/take.json'))['frames'];print(','.join(str(3516+f[k]) for k in ['s01','s02','houseSlam','houseLeaf','houseOut','click1','bank.1','s04','signHit','steelHit','s05','rampOn','windowsRoof','drainIn'])+','+str(3516+f['out']-1))"); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $F --out /tmp/fl/p96x/scene > $R/scene.txt 2>&1; r=$?
echo "EXIT p96x-scene(base $H, 15 frames of the scene by the take's names, film $F: $(ls /tmp/fl/p96x/scene/*.png 2>/dev/null | wc -l) pictures drawn; errors in the log $(grep -ci 'error\|no frame called' $R/scene.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
N=$((E+1+$1-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/p96x/on$1 > $R/on-$1.txt 2>&1; r=$?
echo "EXIT p96x-on-$1(base $H, pinball on: the film's $N, which is Thursday's $1, alone on a fresh page; sha256 $(sha256sum < $(ls /tmp/fl/p96x/on$1/*.png | head -1) | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p96x-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f, head $(git rev-parse --short=8 HEAD)) 0 $(date -u)" >> $L
