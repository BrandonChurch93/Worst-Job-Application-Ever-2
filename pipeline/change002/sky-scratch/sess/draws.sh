cd /tmp/sess
R=/tmp/p18join/ REPS=0 FORMAT=hd node kf3.mjs q1 8088 9150 9195 > /tmp/sess/q1.log 2>&1; echo "Q1 EXIT $?"
sed -i 's/strength: 1.6, colour: \[0.55, 0.72, 1.0\]/strength: 2.4, colour: [0.55, 0.72, 1.0]/' /tmp/p18join/src/arena/roomlight.ts
R=/tmp/p18join/ REPS=0 FORMAT=hd node kf3.mjs q2 9150 9195 > /tmp/sess/q2.log 2>&1; echo "Q2 EXIT $?"
sed -i 's/strength: 2.4, colour: \[0.55, 0.72, 1.0\]/strength: 1.6, colour: [0.55, 0.72, 1.0]/' /tmp/p18join/src/arena/roomlight.ts
sed -i '229s/.*/        gl_FragColor = h > 0.0 ? vec4(1.0, 0.0, 1.0, 1.0) : vec4(mix(uClear, col, uK), 1.0);/' /tmp/p18join/src/arena/beyond.ts
R=/tmp/p18join/ REPS=0 FORMAT=hd node kf3.mjs q3 9670 9700 9740 9780 9820 9840 9870 9900 9930 > /tmp/sess/q3.log 2>&1; echo "Q3 EXIT $?"
cp /tmp/p18/src/arena/beyond.ts /tmp/p18join/src/arena/beyond.ts
