cd /home/user/workspace/wjae
K=src/scenes/pinball/kit/table-lights.ts
fr() { f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f; [ $f -ge 850 ]; }
cp /tmp/kit-s2.ts $K; npx tsc --noEmit -p . | head -3
fr && { rm -rf /tmp/T3; node tools/scene-frames.mjs --scene pinball --film-frames $(seq -s, 4072 4084) --out /tmp/T3 > /tmp/T3.log 2>&1; }
sed -e "s/__L__/0/" -e "s/__H__/1/" /tmp/kit-st.ts > $K
fr && { rm -rf /tmp/T4; node tools/scene-frames.mjs --scene pinball --film-frames $(seq -s, 4072 4084) --out /tmp/T4 > /tmp/T4.log 2>&1; }
git checkout HEAD -- src/scenes/pinball; cp /tmp/kit-s2.ts $K; git status --short
fr && { rm -rf /tmp/S2; node tools/scene-frames.mjs --scene pinball --film-frames $(seq -s, 4072 4084) --out /tmp/S2 > /tmp/S2.log 2>&1; }
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
