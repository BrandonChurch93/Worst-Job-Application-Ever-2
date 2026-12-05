# p33.sh : lays mend17 and draws the two at-rest proof frames with every scene off; restores the tree
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-m33.ts src/scenes/pinball/kit/table-lights.ts; md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/switches.ts
free -m | sed -n 2p | awk '{print "free",$4}'
rm -rf /tmp/OF-m33; node /tmp/oldframe.mjs 4000,5334 /tmp/OF-m33 > /tmp/OF-m33.log 2>&1
git checkout HEAD -- src/scenes/pinball; git status --short
wc -c /tmp/OF-m33/*.png; sha256sum /tmp/OF-m33/*.png; TZ=America/Denver date +%T; echo ALLDONE
