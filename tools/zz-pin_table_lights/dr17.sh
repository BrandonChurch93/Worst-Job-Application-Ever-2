# dr17.sh KIT SWITCHES OUTDIR FRAMES FX(fx|fx-pale1) : as dr14.sh (base lens, stand-in copy of the eleventh lay) with the effects' pair of 5724cc37 laid in
# (kit/fire.ts b0961dee, kit/fx.ts 247e790a); fx-pale1 is a stand-in on this disk only: the same fx.ts with the field pale read as 1 where a call leaves it out. Restores the tree.
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts; cp /tmp/take-eleventh-pipe-standin.json src/scenes/pinball/take.json
cp /tmp/fxpair/fire.ts src/scenes/pinball/kit/fire.ts; cp /tmp/fxpair/$5.ts src/scenes/pinball/kit/fx.ts
md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/kit/fire.ts src/scenes/pinball/kit/fx.ts src/scenes/pinball/switches.ts
npx tsc --noEmit -p . | head -5
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
