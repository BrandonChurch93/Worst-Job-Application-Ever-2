cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p6-t2 || { echo "EXIT p6u-stop(could not check the join out) 1 $(date -u)" >> /tmp/r10/j18.log; exit 1; }
L=/tmp/r10/j18.log; R=/tmp/r10/p6; T=p6u
rm -rf /tmp/fl/$T-g /tmp/fl/$T-s
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT $T-stop(the join's tree is not clean) 1 $(date -u)" >> $L; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD)
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
s=$(date +%s); npx tsc --noEmit > $R/$T-tsc.txt 2>&1; r=$?
echo "EXIT $T-tsc(pass 6 trial 2 (fight 91ddaa74, finish f06abb8c, arena dba62381, wreck 1b345a26, boss-look 75bedc56, camera a4eba4e9, acting 3b306607, boss 5d4d0d49 as files on 0811367c, TEAR.on true), local, not pushed, $H, $(grep -c 'error TS' $R/$T-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts > $R/$T-vt.txt 2>&1; r=$?
echo "EXIT $T-tests(join $H, 16 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8w-fight-wreck-kit.test.ts > $R/$T-vtw.txt 2>&1; r=$?
echo "EXIT $T-tests-wreck(join $H, the wreck's test file alone: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vtw.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/$T-g/$f > $R/$T-gate-$f.txt 2>&1; r=$?
echo "EXIT $T-gate-$f(join $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/$T-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
echo "EXIT $T-status(join $(git rev-parse --short=8 HEAD) on $BR, tree status lines $(git -C /tmp/jn status --short | wc -l), switch file there $(md5sum < /tmp/jn/src/film-order.json | cut -c1-8) want $W) 0 $(date -u)" >> $L
