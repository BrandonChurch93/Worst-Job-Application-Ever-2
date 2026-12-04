L=/tmp/r10/j18.log; R=/tmp/r10/p95u
rm -rf /tmp/fl/p95u
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p95u-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p95u-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
echo "EXIT p95u-file($H: sha256 of src/table/real/lights/pinfx.ts $(sha256sum < src/table/real/lights/pinfx.ts | cut -c1-64); on 8fdcbd99 $(git show 8fdcbd99:src/table/real/lights/pinfx.ts | sha256sum | cut -c1-64); files that differ from 8fdcbd99 outside src/scenes/pinball and tests: $(git diff --name-only 8fdcbd99 HEAD -- . ':!src/scenes/pinball' ':!tests' | tr '\n' ' ')) 0 $(date -u)" >> $L
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p95u-tsc(TRIAL, local only, not pushed: ae31344c plus the 678 clock d600ab98, pay-out 6907a007, parts 3b393042, pin_pose_1 7ca631bc, pin_pose_2 3b4074b5, cells 515bfedd 36e7d405 53cc4ae5 d91ab25f 6a1fe199, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-film-clock-sets.test.ts $(ls tests/*pinball*.test.ts | tr "\n" " ") > $R/vt.txt 2>&1; r=$?
echo "EXIT p95u-tests(pinball base $H, every pinball test file and two wire files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT p95u-list(base $H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p95u-starts(the same: $(grep -v 'lies on\|INEFFECTIVE' $R/list.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-600)) $r $(date -u)" >> $L
s=$(date +%s); F=$(python3 -c "
import json;f=json.load(open('src/scenes/pinball/take.json'))['frames'];print(','.join(str(3516+f[k]) for k in ['s01','s02','houseSlam','houseLeaf','houseOut','click1','bank.1','s04','signHit','steelHit','s05','rampOn','windowsRoof','drainIn'])+','+str(3516+f['out']-1))"); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $F --out /tmp/fl/p95u/scene > $R/scene.txt 2>&1; r=$?
echo "EXIT p95u-scene(base $H, 15 frames of the scene by the take's names, film $F: $(ls /tmp/fl/p95u/scene/*.png 2>/dev/null | wc -l) pictures drawn; errors in the log $(grep -ci 'error\|no frame called' $R/scene.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p95u-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f, head $(git rev-parse --short=8 HEAD)) 0 $(date -u)" >> $L
