# dr21.sh KIT SWITCHES OUTDIR FRAMES : as dr16.sh with one fixed view laid as the lens of the second sequence for the draw only (/tmp/lens-fixed346.ts); restores the tree
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts; cp /tmp/take-twelfth-ramp.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts; cp /tmp/s05-standin-take.c5ac2eba.ts src/scenes/pinball/kit/s05-standin-take.ts ; cp /tmp/lens-fixed346.ts src/scenes/pinball/s02/lens.ts
md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/take.json src/scenes/pinball/kit/path.ts src/scenes/pinball/switches.ts
npx tsc --noEmit -p . | head -5
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
