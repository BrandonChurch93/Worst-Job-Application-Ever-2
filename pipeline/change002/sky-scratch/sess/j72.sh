F="tests/b-video.test.ts tests/c8s-boss-away.test.ts tests/c8s-boss-blows.test.ts tests/c8s-boss-bolt.test.ts tests/c8s-boss-kick.test.ts tests/c8s-boss-pin.test.ts tests/c8s-boss-stab.test.ts tests/c8s-boss-swipe.test.ts tests/c8s-wire.test.ts tests/config.test.ts tests/k-fight-lens.test.ts tests/k-film-cues.test.ts tests/k-blast.test.ts tests/polish-turn2.test.ts tests/wire-vacuum-cut-on.test.ts tests/k-fight-shots.test.ts tests/c8-wounds.test.ts"
cd /tmp/cc_cb
ls $F 2>&1 | rg "No such" | cut -c1-120
npx vitest run $F --reporter=default --reporter=json --outputFile.json=/tmp/sess/cb-12.json > /tmp/sess/cb-12.log 2>&1; echo "JOIN cb4be3a6 clean copy, the files EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/cb-12.log | rg "Test Files|Tests  " | cut -c1-200
cd /tmp/cc_w7
npx vitest run $F --reporter=default --reporter=json --outputFile.json=/tmp/sess/w7-12.json > /tmp/sess/w7-12.log 2>&1; echo "cc_w7 OFF, the files EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/w7-12.log | rg "Test Files|Tests  " | cut -c1-200
npx vitest run tests/config.test.ts -t "the real config has no problems" > /tmp/sess/w7-config.log 2>&1
date -u +%H:%M:%S
