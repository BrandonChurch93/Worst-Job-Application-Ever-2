D=/tmp/cc_j88
T="tests/roughcut.test.ts tests/film-captions-place.test.ts tests/step2-dial.test.ts tests/b-shell-script.test.ts tests/decision-acting.test.ts tests/step5.test.ts tests/audio-levels-moments.test.ts tests/audio-late.test.ts tests/b-voice.test.ts tests/step2.test.ts tests/step2-dial-acting.test.ts tests/audio-visit.test.ts tests/decision-fix.test.ts tests/decision-view.test.ts tests/decision-wait.test.ts tests/decision.test.ts tests/careers-fix-landing.test.ts"
cp /tmp/sess/zz-row88.test.ts $D/tests/zz-row88.test.ts
cd $D
rg -n "WAIT_HOLD_FRAMES =" src/pages/step5/timeline.ts
ROW88_OUT=/tmp/sess/ls-n0.txt npx vitest run tests/zz-row88.test.ts > /tmp/sess/zz0.log 2>&1; echo "LIVE SHAPES n0 EXIT $?"
sed -i 's/^export const WAIT_HOLD_FRAMES = 0$/export const WAIT_HOLD_FRAMES = 68/' src/pages/step5/timeline.ts
rg -n "WAIT_HOLD_FRAMES =" src/pages/step5/timeline.ts
ROW88_OUT=/tmp/sess/ls-n68.txt npx vitest run tests/zz-row88.test.ts > /tmp/sess/zz68.log 2>&1; echo "LIVE SHAPES n68 EXIT $?"
node tools/cut.mjs --check > /tmp/sess/cut68.log 2>&1; echo "CUT CHECK n68 EXIT $?"
npx vitest run $T > /tmp/sess/t68.log 2>&1; echo "TESTS n68 EXIT $?"
cd /tmp/p18 && git archive cb4be3a6 src/pages/step5 | tar -x -C $D
cd $D
rg -c "WAIT_HOLD_FRAMES" src/pages/step5/timeline.ts
ROW88_OUT=/tmp/sess/ls-clean.txt npx vitest run tests/zz-row88.test.ts > /tmp/sess/zzc.log 2>&1; echo "LIVE SHAPES clean EXIT $?"
rm -f $D/tests/zz-row88.test.ts
sed -i 's/^export const VIEW = { zoom: 1.5, at: \[960, 720\],/export const VIEW = { zoom: 1.5, at: [1240, 720],/' /tmp/cc_wA/src/pages/step5/timeline.ts
rg -n "^export const VIEW" /tmp/cc_wA/src/pages/step5/timeline.ts | cut -c1-80
cd /tmp/sess && R=/tmp/cc_wA/ node ord8.mjs wAv 11052; echo "WAY A VIEW DRAW EXIT $?"
