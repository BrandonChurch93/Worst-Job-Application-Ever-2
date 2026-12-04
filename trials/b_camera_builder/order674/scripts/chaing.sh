B=/home/user/.perplexity/attachments/6f0d345909a643aa85c644023c50c03c/order674-boss-fall-trial-14.patch
W=/home/user/.perplexity/attachments/ee58d2e3044f42d581c06d4c63d2f40e/order674-fight-watch-trial-1.patch
cd /tmp/k1/reh
git apply $B; rc=$?; echo "$T BOSS PATCH 14 LAID EXIT $rc"
git apply $W; rc=$?; echo "$T FIGHT WATCH LAID EXIT $rc"
n=$(grep -c "{ cue: 'FALL', after: 0, big: true, to: \['pillar.1', \[1140, 300\], \[770, 285\], \[1215, 825\]\] }," src/arena/beyond.ts)
sed -i "/{ cue: 'FALL', after: 0, big: true, to: \['pillar.1', \[1140, 300\], \[770, 285\], \[1215, 825\]\] },/d" src/arena/beyond.ts; rc=$?; echo "$T BOLT ROW HELD OUT EXIT $rc lines found $n lines taken $(git diff --numstat src/arena/beyond.ts | cut -f1,2 | tr '\t' ' ')"
T=$T TRS="$TRS" FB=$FB bash /tmp/k1/o674/chain.sh
cd /tmp/k1/reh; git checkout -- src/arena/beyond.ts; rc=$?; echo "$T BOLT ROW BACK EXIT $rc"
git apply -R $W; rc=$?; echo "$T FIGHT WATCH UNLAID EXIT $rc"
git apply -R $B; rc=$?; echo "$T BOSS PATCH 14 UNLAID EXIT $rc"
echo "$T FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8) shots $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
echo "$T ALL DONE"
