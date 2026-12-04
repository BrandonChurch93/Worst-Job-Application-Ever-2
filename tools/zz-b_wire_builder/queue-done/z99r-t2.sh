L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/t2
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-tears.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts tests/c8w-fight-wreck-kit.test.ts"
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean scratch-trial2 || { echo "EXIT t2-stop(could not check the scratch join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT t2-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D /tmp/fl/t2-g; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/t2-tsc.txt 2>&1; r=$?
echo "EXIT t2-tsc(SCRATCH JOIN for the clip of trial 2, $H, not a pass: boss caeca553, boss-look b8fc6624, sky c5fe4b1b, arena e1c88e95, wreck 37c96f04, camera ea7c20d9 as files on the pass 7 join a5f58cf2; TALL.on, KICK.on, DEATH.strike, ROOM_HULL.on true; $(grep -c 'error TS' $R/t2-tsc.txt) errors: $(grep 'error TS' $R/t2-tsc.txt | head -4 | cut -c1-160 | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run $T > $R/t2-vt.txt 2>&1; r=$?
echo "EXIT t2-tests(scratch join $H, 18 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/t2-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/t2-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/t2-g/$f > $R/t2-gate-$f.txt 2>&1; r=$?
echo "EXIT t2-gate-$f(scratch join $H, the fight scene on, the trial's switches on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/t2-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12377,12462,12491,12519,12548,12605,12634,12663,12720 --out $D/new > $R/t2-new.txt 2>&1; r=$?
echo "EXIT t2-new(scratch join $H, draft tier, 2 moments a frame: the wreck's nine 12377, 12462, 12491, 12519, 12548, 12605, 12634, 12663, 12720 asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/t2-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT t2-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
