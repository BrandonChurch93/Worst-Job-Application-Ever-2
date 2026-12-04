L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/c8
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-tears.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts tests/c8w-fight-wreck-kit.test.ts"
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
free() { [ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ]; }
cd /tmp/jn && clean crit8 || { echo "EXIT c8d-stop(could not check the scratch lay out) 1 $(date -u)" >> $L; exit 1; }
free || { echo "EXIT c8d-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D/dive $D/cmp0 $D/cmp1
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --film-frames 11662,12326,12433 --out $D/cmp0 > $R/c8d-cmp0.txt 2>&1; r=$?
echo "EXIT c8d-cmp0(scratch lay $(git rev-parse --short=8 HEAD) BEFORE the dive and the new finish, draft: 11662, 12326, 12433 asked, $(ls $D/cmp0/*.png 2>/dev/null | wc -l) drawn; sha256 $(cd $D/cmp0 && sha256sum *.png | cut -c1-16,65- | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean crit8-dive-fin || { echo "EXIT c8d-stop(could not check the lay with the dive out) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/c8d-tsc.txt 2>&1; r=$?
echo "EXIT c8d-tsc(LOCAL SCRATCH LAY $H = 01008314 with acting's dive d1a753e6 (two files) and finish 014f3d11 (two files), not a pass, not pushed; $(grep -c 'error TS' $R/c8d-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12719,12740,12760,12778,12796,12804,12812 --out $D/dive > $R/c8d-new.txt 2>&1; r=$?
echo "EXIT c8d-new(scratch lay $H, draft tier, 2 moments a frame: 12719, 12740, 12760, 12778, 12796, 12804, 12812 asked, $(ls $D/dive/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/c8d-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
free || { echo "EXIT c8d-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --film-frames 11662,12326,12433 --out $D/cmp1 > $R/c8d-cmp1.txt 2>&1; r=$?
echo "EXIT c8d-cmp1(scratch lay $H WITH the dive and the new finish, draft: 11662, 12326, 12433 asked, $(ls $D/cmp1/*.png 2>/dev/null | wc -l) drawn; sha256 $(cd $D/cmp1 && sha256sum *.png | cut -c1-16,65- | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/c8d-g/$f > $R/c8d-gate-$f.txt 2>&1; r=$?
echo "EXIT c8d-gate-$f(scratch lay $H with the dive and the new finish, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/c8d-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 600 npx vitest run $T > $R/c8d-vt.txt 2>&1; r=$?
echo "EXIT c8d-tests(scratch lay $H, 18 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/c8d-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') failed files: $(sed 's/\x1b\[[0-9;]*m//g' $R/c8d-vt.txt | grep -E '^ (❯|FAIL) +tests/[a-z0-9-]*\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT c8d-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
