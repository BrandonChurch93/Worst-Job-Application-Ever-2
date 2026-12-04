set -u
J=/tmp/p18join
cd /tmp/sess
cp /tmp/p18/src/arena/beyond.ts $J/src/arena/beyond.ts
R=$J/ REPS=0 FORMAT=hd node kf3.mjs w1 8760 8800 8850 9020 9100; echo "w1 $?"
sed -i 's/const level = clamp01/const level = 0 * clamp01/' $J/src/pages/step4/real/rise.ts; rg -c "const level = 0 \* clamp01" $J/src/pages/step4/real/rise.ts
R=$J/ REPS=0 FORMAT=hd node kf3.mjs w2 8760 8800 8850; echo "w2 $?"
sed -i 's/low: \[320, 0.4, 3, 20\]/low: [320, 0, 3, 20]/' $J/src/arena/beyond.ts; rg -c "low: \[320, 0, 3, 20\]" $J/src/arena/beyond.ts
R=$J/ REPS=0 FORMAT=hd node kf3.mjs w3 8800; echo "w3 $?"
git -C $J checkout -q -- src/pages/step4/real/rise.ts
cp /tmp/p18/src/arena/beyond.ts $J/src/arena/beyond.ts
sed -i 's/\[CUE.ROUND2 + 30, 0.74\]/[CUE.ROUND2 + 30, 0.9]/; s/\[CUE.STAGE2, 0.78\]/[CUE.STAGE2, 0.9]/' $J/src/arena/roomlight.ts; rg -c "0\.9\]" $J/src/arena/roomlight.ts
R=$J/ REPS=0 FORMAT=hd node kf3.mjs w4 9020 9100; echo "w4 $?"
git -C $J checkout -q -- src/arena/roomlight.ts
git -C $J status --short | rg -v '^\?\?'
