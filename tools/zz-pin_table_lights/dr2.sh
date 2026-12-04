# dr2.sh KIT SWITCHES OUTDIR FRAMES : full-picture draw of /tmp/kit-KIT.ts with /tmp/switches-SWITCHES.ts into /tmp/OUTDIR; restores the tree
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts; npx tsc --noEmit -p . | head -5
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
