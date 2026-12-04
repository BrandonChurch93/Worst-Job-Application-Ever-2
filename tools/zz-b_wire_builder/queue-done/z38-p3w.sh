L=/tmp/r10/j18.log; R=/tmp/r10/p3w
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
rm -rf /tmp/fl/p3w /tmp/fl/p3wg
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p3w-tsc(prepared join for pass 3, not pushed, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT p3w-tests(prepared join $H, 16 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8w-fight-wreck-kit.test.ts > $R/vtw.txt 2>&1; r=$?
echo "EXIT p3w-tests-wreck(prepared join $H, the wreck's test file alone: $(sed 's/\x1b\[[0-9;]*m//g' $R/vtw.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
pic() { p=$1
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/p3w/p$p > $R/pic-$p.txt 2>&1; r=$?
echo "EXIT p3w-picture-$p(prepared join $H, Thursday's scored settings, one picture of $p: $(ls /tmp/fl/p3w/p$p/*.png 2>/dev/null | wc -l) drawn, $(grep 'drew' $R/pic-$p.txt | tail -1 | sed 's/scene-frames: //'); lines of 'will always be undefined' $(grep -c 'will always be undefined' $R/pic-$p.txt); page errors $(grep -ci 'TypeError\|is not a function' $R/pic-$p.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
}
for p in 20.1 20.3 23.1 23.3+ 52.1 52.4 53.1 53.2 54.1 55.4; do pic $p; done
echo "EXIT p3w-first-ten(the lens stills and the wreck's are drawn) 0 $(date -u)" >> $L
for f in 12833 12834 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p3wg/$f > $R/gate-$f.txt 2>&1; r=$?
echo "EXIT p3w-gate-$f(prepared join $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p3wg/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
for p in 27.2+ 39.2 40.3 49.3 35.1 36.1; do pic $p; done
echo "EXIT p3w-status(join tree status lines $(git -C /tmp/jn status --short | wc -l), switch file there $(md5sum < /tmp/jn/src/film-order.json | cut -c1-8) want $W) 0 $(date -u)" >> $L
