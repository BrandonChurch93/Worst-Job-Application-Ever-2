L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7f2
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-tears.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts tests/c8w-fight-wreck-kit.test.ts"
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-f2 || { echo "EXIT p7f2-stop(could not check the scratch join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7f2-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D /tmp/fl/p7f2-g; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7f2-tsc.txt 2>&1; r=$?
echo "EXIT p7f2-tsc(LOCAL TRIAL $H, not pushed: the fight builder's da3b4d7c (three files) laid on the pass 7 join a5f58cf2; $(grep -c 'error TS' $R/p7f2-tsc.txt) errors: $(grep 'error TS' $R/p7f2-tsc.txt | head -4 | cut -c1-160 | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run $T > $R/p7f2-vt.txt 2>&1; r=$?
echo "EXIT p7f2-tests(trial $H, 18 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7f2-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7f2-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p7f2-g/$f > $R/p7f2-gate-$f.txt 2>&1; r=$?
echo "EXIT p7f2-gate-$f(trial $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p7f2-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
clean p6-t4; exit 1; }
rm -rf $D /tmp/fl/p7f2-g; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7f2-tsc.txt 2>&1; r=$?
echo "EXIT p7f2-tsc(LOCAL TRIAL $H, not pushed: the fight builder's da3b4d7c (three files) laid on the pass 7 join a5f58cf2; $(grep -c 'error TS' $R/p7f2-tsc.txt) errors: $(grep 'error TS' $R/p7f2-tsc.txt | head -4 | cut -c1-160 | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run $T > $R/p7f2-vt.txt 2>&1; r=$?
echo "EXIT p7f2-tests(trial $H, 18 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7f2-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7f2-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p7f2-g/$f > $R/p7f2-gate-$f.txt 2>&1; r=$?
echo "EXIT p7f2-gate-$f(trial $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p7f2-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 8382,8396,8408,8416,8456,8464,8512,8524,8453,8454,10203,10214,11140,11176,11190 --out $D/new > $R/p7f2-new.txt 2>&1; r=$?
echo "EXIT p7f2-new(trial $H, draft tier, 2 moments a frame: the fight builder's 15 (8382, 8396, 8408, 8416, 8456, 8464, 8512, 8524; 8453, 8454; 10203, 10214; 11140, 11176, 11190) asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7f2-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT p7f2-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
