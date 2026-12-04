cd $1
npx tsc --noEmit -p . > /tmp/sess/$2-tsc.log 2>&1; echo "TSC $2 EXIT $?"
npx vitest run tests/roughcut.test.ts tests/film-captions-place.test.ts tests/step2-dial.test.ts tests/b-shell-script.test.ts tests/decision-acting.test.ts tests/step5.test.ts tests/audio-levels-moments.test.ts tests/audio-late.test.ts tests/b-voice.test.ts tests/step2.test.ts tests/step2-dial-acting.test.ts tests/audio-visit.test.ts tests/decision-fix.test.ts tests/decision-view.test.ts tests/decision-wait.test.ts tests/decision.test.ts tests/careers-fix-landing.test.ts $3 > /tmp/sess/$2-t.log 2>&1; echo "TESTS $2 EXIT $?"
sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/$2-t.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
node tools/cut.mjs --check > /tmp/sess/$2-cut.log 2>&1; echo "CUT CHECK $2 EXIT $?"
tail -4 /tmp/sess/$2-cut.log | cut -c1-240
