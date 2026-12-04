L=/tmp/r10/j18.log; R=/tmp/r10/pb1
cd /tmp/sf || exit 1
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT pb1-tsc(both scene bases, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/c8s-fight-clock.test.ts > $R/vt.txt 2>&1; r=$?
echo "EXIT pb1-tests(wiring's 5 new files and the keeper's clock test: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +Tests ' | tr -s ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
