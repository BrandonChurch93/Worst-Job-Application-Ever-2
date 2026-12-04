L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/c8
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-tears.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts tests/c8w-fight-wreck-kit.test.ts"
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean crit8 || { echo "EXIT c8-stop(could not check the scratch lay out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT c8-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D /tmp/fl/c8-g; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/c8-tsc.txt 2>&1; r=$?
echo "EXIT c8-tsc(LOCAL SCRATCH LAY for the critic's frames, $H, not a pass, not pushed: camera 6f4d2425, 4e191322, 14232d1a, wreck 37c96f04, sky 9c6c9a48, finish 7c33137f, boss-look 5f32546e, fight da3b4d7c as files on the pass 7 join a5f58cf2; $(grep -c 'error TS' $R/c8-tsc.txt) errors: $(grep 'error TS' $R/c8-tsc.txt | head -4 | cut -c1-160 | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 1200 node tools/scene-frames.mjs --scene fight --film-frames 8382,8396,8408,8416,8453,8454,8456,8464,8512,8524,10203,10214,10620,10633,10640,11140,11176,11190,11575,11576,12060,12090,12205,12440,12500,12540,12556,12580,12620,12640,12700,12760,12819,12826 --out $D/new > $R/c8-new.txt 2>&1; r=$?
echo "EXIT c8-new(scratch lay $H, draft tier, 2 moments a frame, one run in rising order: 34 frames asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/c8-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --film-frames 12090 --tier review --out $D/rv > $R/c8-rv.txt 2>&1; r=$?
echo "EXIT c8-rv(scratch lay $H, REVIEW tier, 8 moments a frame: the film's 12090 alone; $(ls $D/rv/*.png 2>/dev/null | wc -l) drawn) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean crit8-in7 && { H2=$(git rev-parse --short=8 HEAD)
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --film-frames 12556,12580,12620 --out $D/in7 > $R/c8-in7.txt 2>&1; r=$?
echo "EXIT c8-in7(scratch lay $H2 = $H with the camera's a55299f9 s8 lens file, the death row from inside pillar 7, draft tier: 12556, 12580, 12620 asked, $(ls $D/in7/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/c8-in7.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; }
clean crit8
s=$(date +%s); timeout 900 npx vitest run $T > $R/c8-vt.txt 2>&1; r=$?
echo "EXIT c8-tests(scratch lay $H, 18 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/c8-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/c8-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/c8-g/$f > $R/c8-gate-$f.txt 2>&1; r=$?
echo "EXIT c8-gate-$f(scratch lay $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/c8-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
clean p6-t4
echo "EXIT c8-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
