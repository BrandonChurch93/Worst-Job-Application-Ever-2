L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7d
cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p6-t4 || { echo "EXIT p7f-stop(could not check the join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7f-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; exit 1; }
rm -rf $D /tmp/fl/p7f-g; mkdir -p $D
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 9289,9460,9860,10546,10575,11061 --out $D/old > $R/p7f-old.txt 2>&1; r=$?
echo "EXIT p7f-old(the pushed pass 6 join $(git rev-parse --short=8 HEAD) with the fight builder's 91ddaa74, draft tier: six contact frames asked, $(ls $D/old/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7f-old.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q p7-fb1 || { echo "EXIT p7f-stop(could not check the trial out) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7f-tsc.txt 2>&1; r=$?
echo "EXIT p7f-tsc(LOCAL TRIAL $H, not pushed: the fight builder's aa155849, three files, laid on the pass 6 join 8f3e2c5f; $(grep -c 'error TS' $R/p7f-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts > $R/p7f-vt.txt 2>&1; r=$?
echo "EXIT p7f-tests(trial $H, 16 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7f-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7f-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 1200 node tools/scene-frames.mjs --scene fight --film-frames 9289,9460,9860,10546,10575,11061,10147,10190,10197,10203,10214,8382,8396,8408,8416,8456,8464,8512,8524 --out $D/new > $R/p7f-new.txt 2>&1; r=$?
echo "EXIT p7f-new(trial $H, the fight builder's aa155849 on the pass 6 join, draft tier: 19 frames asked (six contact frames, five on the word, eight pulls), $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7f-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p7f-g/$f > $R/p7f-gate-$f.txt 2>&1; r=$?
echo "EXIT p7f-gate-$f(trial $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p7f-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q p6-t4
echo "EXIT p7f-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
