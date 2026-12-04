L=/tmp/r10/j18.log; R=/tmp/r10/p6
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts tests/c8w-fight-wreck-kit.test.ts"
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-j1z || { echo "EXIT p7j-stop(could not check the trial join out) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7j-tsc.txt 2>&1; r=$?
echo "EXIT p7j-tsc(LOCAL TRIAL JOIN $H toward pass 7, not pushed: boss 748fa38f, arena 9a64c14b, camera e6e80373, wreck ccfa9af0, finish 2521d43d as files on 8f3e2c5f, TEAR.on true, then acting R 2dbf8d71 and fight R 58b9f241 last; $(grep -c 'error TS' $R/p7j-tsc.txt) errors: $(grep 'error TS' $R/p7j-tsc.txt | head -4 | cut -c1-160 | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run $T > $R/p7j-vt.txt 2>&1; r=$?
echo "EXIT p7j-tests(trial join $H, 17 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7j-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7j-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT p7j-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee) 0 $(date -u)" >> $L
