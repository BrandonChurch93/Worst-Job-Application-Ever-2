cd /home/user/workspace/wjae
rm -rf /tmp/t4 /tmp/t4-held /tmp/t4-head
node pipeline/change002/pinball-frames.mjs --at 22.9501,23.2501,23.5668,23.6001 --format hd --tier review --name g --tiles /tmp/t4 | tail -1; echo "trial render exit ${PIPESTATUS[0]}"
cp src/pages/step3/storm.ts /tmp/storm.ts.trial
sed -i 's/near: 0.09, kick: 0.35/near: 0, kick: 0/; s/pan: 0.1, truck: 0.1/pan: 0, truck: 0/' src/pages/step3/storm.ts
grep -c "near: 0, kick: 0, .*pan: 0, truck: 0" src/pages/step3/storm.ts
node pipeline/change002/pinball-frames.mjs --at 22.9501 --format hd --tier review --name g --tiles /tmp/t4-held | tail -1; echo "held render exit ${PIPESTATUS[0]}"
cp /tmp/storm.ts.trial src/pages/step3/storm.ts
git stash -u -q; echo "stash exit $?"
node pipeline/change002/pinball-frames.mjs --at 22.9501,23.2501 --format hd --tier review --name g --tiles /tmp/t4-head | tail -1; echo "head render exit ${PIPESTATUS[0]}"
git stash pop -q; echo "pop exit $?"
git status --short
