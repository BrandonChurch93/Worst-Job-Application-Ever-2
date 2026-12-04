L=/tmp/r10/j18.log; R=/tmp/r10/jn3
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
rm -rf /tmp/fl/jn3 /tmp/fl/jn3g /tmp/fl/jn3c
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT jn3-tsc(the join for pass 2, $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for p in 13.4 44.4 50.4; do
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/jn3/p$p > $R/pic-$p.txt 2>&1; r=$?
echo "EXIT jn3-picture-$p(the join $H, one picture of $p: $(ls /tmp/fl/jn3/p$p/*.png 2>/dev/null | wc -l) drawn, $(grep 'drew' $R/pic-$p.txt | tail -1 | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/c8s-fight-clock.test.ts tests/c8w-fight-wreck-kit.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT jn3-tests(the join $H, wiring's five, the clock's and the builders' eight test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Test Files ' | tr -s ' ');$(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/jn3g/$f > $R/gate-$f.txt 2>&1; r=$?
echo "EXIT jn3-gate-$f(the join $H, the fight scene on: the film's $f alone and first in its session; sha256 $(sha256sum < /tmp/fl/jn3g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
cd /tmp/sf || exit 1
for f in 12833 12834 13133; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/jn3c/$f > $R/control-$f.txt 2>&1; r=$?
echo "EXIT jn3-control-$f(the base, fight cells empty, the fight scene on: the film's $f alone and first; sha256 $(sha256sum < /tmp/fl/jn3c/$f/f0$f.png | cut -c1-16) against the join's $(sha256sum < /tmp/fl/jn3g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
echo "EXIT jn3-status(join tree status lines $(git -C /tmp/jn status --short | wc -l), switch file there $(md5sum < /tmp/jn/src/film-order.json | cut -c1-8) want $W) 0 $(date -u)" >> $L
