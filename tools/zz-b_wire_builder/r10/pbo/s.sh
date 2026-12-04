L=/tmp/r10/j18.log; R=/tmp/r10/pbo
cd /tmp/pbc || exit 1
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/pbs-tsc.txt 2>&1; r=$?
echo "EXIT pbs-tsc(pinball base with the switch holdJolt, $H, $(grep -c 'error TS' $R/pbs-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/b-pinball-door-seat.test.ts tests/b-pinball-span3.test.ts tests/b-pinball-span4.test.ts tests/b-pinball-take-law.test.ts tests/b-pinball-take.test.ts > $R/pbs-vt.txt 2>&1; r=$?
echo "EXIT pbs-tests(pinball base $H, 4 wire and 5 take test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/pbs-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT pbs-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f) 0 $(date -u)" >> $L
L=/tmp/r10/j18.log; R=/tmp/r10/pbo
