cd /home/user/workspace/wjae
cp src/pages/step3/index.ts /tmp/index.ts.trial
sed -i 's/^const FACE = { over: 0.94, low: 0.82, turn: 0.9, back: 5, press: 20,\(.*\)wall: 0.6,/const FACE = { over: 0.94, low: 0.82, turn: 0.9, back: 5, press: 5,\1wall: 0,/' src/pages/step3/index.ts
grep -c "press: 5, .*wall: 0," src/pages/step3/index.ts
rm -rf /tmp/t5
node pipeline/change002/pinball-frames.mjs --at 22.9501 --format hd --tier review --name g --tiles /tmp/t5 | tail -1; echo "render exit ${PIPESTATUS[0]}"
cp /tmp/index.ts.trial src/pages/step3/index.ts
git diff --stat | tail -1
