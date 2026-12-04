L=/tmp/r10/j18.log; R=/tmp/r10/pbo
cd /tmp/pbc || exit 1
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/pbq-tsc.txt 2>&1; r=$?
echo "EXIT pbq-tsc(pinball base with shot5.4, burstCorporate, capStrike moved and fx-pay 12fe76cc, $H, $(grep -c 'error TS' $R/pbq-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/wire-scene-place.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/b-pinball-door-seat.test.ts tests/b-pinball-span3.test.ts tests/b-pinball-take-law.test.ts tests/b-pinball-take.test.ts > $R/pbq-vt.txt 2>&1; r=$?
echo "EXIT pbq-tests(pinball base $H, 4 wire and 4 take test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/pbq-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT pbq-status(base tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f) 0 $(date -u)" >> $L
L=/tmp/r10/j18.log; R=/tmp/r10/pbo
