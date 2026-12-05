# dr20.sh KIT SWITCHES OUTDIR FRAMES : as dr18.sh through the door row of the late lens (late.ts md5 fc2f7e95 with its twenty words for the door turned on for the draw, late-base.ts, poses-1.ts and s04/lens.ts of the same head laid from /tmp); the table kit laid from /tmp/table-parts.bd7aad66.ts; the pieces are this tree's; restores the tree
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts; cp /tmp/take-twelfth-door.json src/scenes/pinball/take.json; cp /tmp/path-bbf224dd.ts src/scenes/pinball/kit/path.ts; cp /tmp/s05-standin-take.c5ac2eba.ts src/scenes/pinball/kit/s05-standin-take.ts ; cp /tmp/table-parts.bd7aad66.ts src/scenes/pinball/kit/table-parts.ts; cp /tmp/late.door20.ts src/scenes/pinball/kit/lens/late.ts; cp /tmp/pp1-late-base.ts src/scenes/pinball/kit/lens/late-base.ts; cp /tmp/pp1-poses-1.ts src/scenes/pinball/kit/poses-1.ts; cp /tmp/pp1-s04-lens.ts src/scenes/pinball/s04/lens.ts
md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/take.json src/scenes/pinball/kit/path.ts src/scenes/pinball/switches.ts
npx tsc --noEmit -p . | head -5
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball; rm -f src/scenes/pinball/kit/lens/late-base.ts; git status --short; echo DONE
