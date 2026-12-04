L=/tmp/r10/j18.log; R=/tmp/r10/p4; T=p4k
rm -rf /tmp/fl/$T-g /tmp/fl/$T-s
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT $T-stop(the join's tree is not clean) 1 $(date -u)" >> $L; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD); BEFORE=$(cat $R/before.txt)
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
s=$(date +%s); npx tsc --noEmit > $R/$T-tsc.txt 2>&1; r=$?
echo "EXIT $T-tsc(prepared join for pass 4 with the pair, $H, $(grep -c 'error TS' $R/$T-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts > $R/$T-vt.txt 2>&1; r=$?
echo "EXIT $T-tests(join $H, 16 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8w-fight-wreck-kit.test.ts > $R/$T-vtw.txt 2>&1; r=$?
echo "EXIT $T-tests-wreck(join $H, the wreck's test file alone: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vtw.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/$T-g/$f > $R/$T-gate-$f.txt 2>&1; r=$?
echo "EXIT $T-gate-$f(join $H, bare ON as committed, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/$T-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
stills() { # $1 tag, $2 words
for p in 7.2+ 34.1 39.2; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/$T-s/$1/$p > $R/$T-$1-$p.txt 2>&1; r=$?
P=$(ls /tmp/fl/$T-s/$1/$p/*.png 2>/dev/null | head -1)
echo "EXIT $T-$1-$p($2: place $p, picture $(basename "$P"), md5 $(md5sum < "$P" | cut -c1-32)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done; }
stills on "join $H, the switch BARE.whole true as committed"
sed -i 's/, whole: true, from:/, whole: false, from:/' src/scenes/fight/kit/machine-states.ts
D=$(git diff --stat | tail -1 | tr -s ' ')
stills off "join $H with BARE.whole set false in the tree alone ($D)"
f=12832
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/$T-g/off$f > $R/$T-off-$f.txt 2>&1; r=$?
echo "EXIT $T-off-$f(join $H with BARE.whole false in the tree alone: the film's $f on a fresh page; sha256 $(sha256sum < /tmp/fl/$T-g/off$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout -q -- src/scenes/fight/kit/machine-states.ts
git checkout -q --detach $BEFORE
stills before "the join before bare, $(git rev-parse --short=8 HEAD)"
git checkout -q $BR
echo "EXIT $T-status(join $(git rev-parse --short=8 HEAD) on $BR, tree status lines $(git -C /tmp/jn status --short | wc -l), switch file there $(md5sum < /tmp/jn/src/film-order.json | cut -c1-8) want $W) 0 $(date -u)" >> $L
