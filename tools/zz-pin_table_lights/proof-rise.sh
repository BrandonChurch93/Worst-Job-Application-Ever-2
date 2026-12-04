set -e
cd /home/user/workspace/wjae
K=src/scenes/pinball/kit/table-lights.ts; S=src/scenes/pinball/switches.ts
fr() { free -m | sed -n 2p | awk '{print "free",$4}'; }
cp /tmp/kit-$1.ts $K; md5sum $K | cut -c1-32
fr; rm -rf /tmp/Q-on; node tools/scene-frames.mjs --scene pinball --film-frames 4161,4167,4171,4172,4210,4216,4276 --out /tmp/Q-on > /tmp/Q-on.log 2>&1
sed -i 's/^export const lampsRunDown = true$/export const lampsRunDown = false/' $S; grep -c "lampsRunDown = false" $S
fr; rm -rf /tmp/Q-off; node tools/scene-frames.mjs --scene pinball --film-frames 4161,4167,4171,4172 --out /tmp/Q-off > /tmp/Q-off.log 2>&1
git checkout HEAD -- $S
git status --short
fr; cp /tmp/off.mjs tools/_off.mjs; rm -rf /tmp/off-new; node tools/_off.mjs --frames 3000,5450,5900 --out /tmp/off-new > /tmp/off.log 2>&1; rm tools/_off.mjs
for d in Q-on Q-off off-new; do echo $d; sha256sum /tmp/$d/*.png | cut -c1-16 | tr '\n' ' '; echo; done
git status --short
