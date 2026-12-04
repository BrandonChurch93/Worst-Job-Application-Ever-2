cd /tmp/sess
D=/tmp/cc_j88
DEC='[{"page":"decision","beat":"decision.wait","at":0.5,"camera":"home"},{"page":"decision","beat":"decision.wait","at":1,"camera":"home"},{"page":"decision","beat":"decision.letter","at":0.3,"camera":"home"},{"page":"decision","beat":"decision.letter","at":0.9,"camera":"home"},{"page":"decision","beat":"decision.metrics","at":0.5,"camera":"home"},{"page":"decision","beat":"decision.metrics","at":1,"camera":"home"},{"page":"decision","beat":"decision.reset","at":0.5,"camera":"home"},{"page":"decision","camera":"home"}]'
BOSS='[{"page":"boss","beat":"boss.slabs","at":0.46,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.35,"camera":"home"},{"page":"boss","beat":"boss.finish","at":1,"camera":"home"},{"page":"boss","camera":"home"},{"page":"boss","beat":"boss.slabs","at":0.2,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.15,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.6,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.85,"camera":"home"}]'
draw() { R=$D/ node live.mjs d$1 "$DEC" > /tmp/sess/d$1.log 2>&1; echo "LIVE DECISION $1 DRAW EXIT $?"; R=$D/ node live.mjs b$1 "$BOSS" > /tmp/sess/b$1.log 2>&1; echo "LIVE BOSS $1 DRAW EXIT $?"; }
rg -n "WAIT_HOLD_FRAMES =" $D/src/pages/step5/timeline.ts
draw n68
sed -i 's/^export const WAIT_HOLD_FRAMES = 68$/export const WAIT_HOLD_FRAMES = 0/' $D/src/pages/step5/timeline.ts
rg -n "WAIT_HOLD_FRAMES =" $D/src/pages/step5/timeline.ts
draw n0
cd $D
node tools/cut.mjs --check > /tmp/sess/cut0.log 2>&1; echo "CUT CHECK n0 EXIT $?"
npx tsc --noEmit -p . > /tmp/sess/tsc0.log 2>&1; echo "TSC n0 EXIT $?"
npx vitest run tests/roughcut.test.ts tests/film-captions-place.test.ts tests/step2-dial.test.ts tests/b-shell-script.test.ts tests/decision-acting.test.ts tests/step5.test.ts tests/audio-levels-moments.test.ts tests/audio-late.test.ts tests/b-voice.test.ts tests/step2.test.ts tests/step2-dial-acting.test.ts tests/audio-visit.test.ts tests/decision-fix.test.ts tests/decision-view.test.ts tests/decision-wait.test.ts tests/decision.test.ts tests/careers-fix-landing.test.ts > /tmp/sess/t0.log 2>&1; echo "TESTS n0 EXIT $?"
cd /tmp/p18 && git archive cb4be3a6 src/pages/step5 | tar -x -C $D
cd /tmp/sess
rg -c "WAIT_HOLD_FRAMES" $D/src/pages/step5/timeline.ts $D/src/pages/step5/index.ts
draw clean
