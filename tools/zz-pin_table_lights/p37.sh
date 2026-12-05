# p37.sh : the at-rest proof for /tmp/kit-m36.ts: the kit laid alone in the tree, every switch as committed, the old-frame script for frames 4000 and 5334; sums and bytes printed; the tree restored.
cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-m36.ts src/scenes/pinball/kit/table-lights.ts; md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/switches.ts
free -m | sed -n 2p | awk '{print "free",$4}'
rm -rf /tmp/OF-m36; node /tmp/oldframe.mjs 4000,5334 /tmp/OF-m36 > /tmp/OF-m36.log 2>&1
git checkout HEAD -- src/scenes/pinball; git status --short
wc -c /tmp/OF-m36/*.png; sha256sum /tmp/OF-m36/*.png; TZ=America/Denver date +%T; echo ALLDONE
