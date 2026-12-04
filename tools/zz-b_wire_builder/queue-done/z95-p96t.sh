L=/tmp/r10/j18.log; R=/tmp/r10/p96t
rm -rf /tmp/fl/p96t
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p96t-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p96t-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
echo "EXIT p96t-file($H: sha256 of src/table/real/lights/pinfx.ts $(sha256sum < src/table/real/lights/pinfx.ts | cut -c1-64); on 8fdcbd99 $(git show 8fdcbd99:src/table/real/lights/pinfx.ts | sha256sum | cut -c1-64); files that differ from 8fdcbd99 outside src/scenes/pinball and tests: $(git diff --name-only 8fdcbd99 HEAD -- . ':!src/scenes/pinball' ':!tests' | tr '\n' ' ')) 0 $(date -u)" >> $L
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p96t-tsc(SCRATCH TRIAL of the 694 lay on 16b787e7: builder 8996abc2, pin_s01 77bda22e, pin_lens 4c86d848, pin_s05 0553fb20, effects a4836dae, parts f77a1249, pin_s04 90ff1a4f, pin_pose_1 be55d70d; under it the 678 clock 2768b425, lens babee23c, lights 41334269, pay-out 6907a007, effects ede01c66, parts ef317da4, pin_pose_1 d810a652 with both late lens files, pin_pose_2 ab00dc70, cells e33a0947 36e7d405 5e941026 1be863c3 5ddb9f11, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-film-clock-sets.test.ts $(ls tests/*pinball*.test.ts | tr "\n" " ") > $R/vt.txt 2>&1; r=$?
echo "EXIT p96t-tests(pinball base $H, every pinball test file and two wire files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT p96t-list(base $H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p96t-starts(the same: $(grep -v 'lies on\|INEFFECTIVE' $R/list.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-600)) $r $(date -u)" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p96t-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f, head $(git rev-parse --short=8 HEAD)) 0 $(date -u)" >> $L
