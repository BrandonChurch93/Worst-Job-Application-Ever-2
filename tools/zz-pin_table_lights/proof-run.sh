set -e
cd /home/user/workspace/wjae
K=src/scenes/pinball/kit/table-lights.ts; S=src/scenes/pinball/switches.ts
fr() { free -m | sed -n 2p | awk '{print "free",$4}'; }
cp /tmp/kit-run5.ts $K
fr; rm -rf /tmp/P-on; node tools/scene-frames.mjs --scene pinball --film-frames 4161,4167,4171,4172,4210,4216,4276 --out /tmp/P-on > /tmp/P-on.log 2>&1
sed -i 's/^export const lampsRunDown = true$/export const lampsRunDown = false/' $S; grep -c "lampsRunDown = false" $S
fr; rm -rf /tmp/P-off; node tools/scene-frames.mjs --scene pinball --film-frames 4161,4167,4171,4172 --out /tmp/P-off > /tmp/P-off.log 2>&1
git checkout HEAD -- $S; cp /tmp/kit-w1.ts $K
fr; rm -rf /tmp/P-w1; node tools/scene-frames.mjs --scene pinball --film-frames 4161,4167,4171,4172 --out /tmp/P-w1 > /tmp/P-w1.log 2>&1
cp /tmp/kit-run5.ts $K
git status --short
fr; cp /tmp/off.mjs tools/_off.mjs; rm -rf /tmp/off-new; node tools/_off.mjs --frames 3000,5450,5900 --out /tmp/off-new > /tmp/off.log 2>&1; rm tools/_off.mjs
for d in P-on P-off P-w1 off-new; do echo $d; sha256sum /tmp/$d/*.png | cut -c1-16 | tr '\n' ' '; echo; done
git status --short
