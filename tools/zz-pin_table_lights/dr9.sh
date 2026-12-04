# dr9.sh KIT SWITCHES OUTDIR FRAMES : as dr8.sh (the seventh lay's stand-in copy) through the still bout lens of wip/pin_pose_1 at head 7c6f182c, laid from /tmp/pose1 with catchRuns, slingOut, boutHeld and saveWide on; restores the tree
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts; cp /tmp/take-turns-standin.json src/scenes/pinball/take.json
cp /tmp/pose1/kit_lens_late.ts src/scenes/pinball/kit/lens/late.ts; cp /tmp/pose1/kit_poses-1.ts src/scenes/pinball/kit/poses-1.ts; cp /tmp/pose1/s04_lens.ts src/scenes/pinball/s04/lens.ts
npx tsc --noEmit -p . | head -5
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
