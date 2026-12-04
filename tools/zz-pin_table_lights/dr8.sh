# dr8.sh KIT SWITCHES OUTDIR FRAMES [PARTS] : as dr6.sh on a stand-in copy of the seventh lay (/tmp/take-turns-standin.json: the lay with three names more that the base still asks for, doorTorn on windowFirst, hqDoorsIn a frame after, winLand a frame before windowsRoof); restores the tree
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts; cp /tmp/take-turns-standin.json src/scenes/pinball/take.json
if [ -n "$5" ]; then cp /tmp/parts-$5.ts src/scenes/pinball/kit/table-parts.ts; fi
md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/kit/table-parts.ts src/scenes/pinball/switches.ts
npx tsc --noEmit -p . | head -5
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
