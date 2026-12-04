L=/tmp/r10/j18.log; R=/tmp/r10/p4; T=p4b
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
s=$(date +%s); npx tsc --noEmit > $R/$T-tsc.txt 2>&1; r=$?
echo "EXIT $T-tsc(TRIAL not pushed: pass 3 join, the lens's up, boss-look c30f7c8a, boss 975ccfbf with bare, $H, $(grep -c 'error TS' $R/$T-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/$T-g/$f > $R/$T-gate-$f.txt 2>&1; r=$?
echo "EXIT $T-film-$f($H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/$T-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
for p in 55.3 55.4; do
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/$T-g/p$p > $R/$T-pic-$p.txt 2>&1; r=$?
echo "EXIT $T-picture-$p($H, one picture of $p: $(grep -o '[0-9]* drawn' $R/$T-pic-$p.txt | head -1); page errors $(grep -ci 'page error\|pageerror' $R/$T-pic-$p.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/c8s-fight-hero.test.ts > $R/$T-vt.txt 2>&1; r=$?
echo "EXIT $T-tests($H, 8 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/$T-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT $T-done($H, tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want $W) 0 $(date -u)" >> $L
