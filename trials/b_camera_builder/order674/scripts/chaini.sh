B=/home/user/.perplexity/attachments/4a8d269269774d1d9c38679dc7153cef/order674-boss-fall-trial-16.patch
A=/home/user/.perplexity/attachments/a248bc197b82471b950d447fcea176e3/arena-674-landing-v5-on-bd814772.patch
W=/home/user/.perplexity/attachments/ee58d2e3044f42d581c06d4c63d2f40e/order674-fight-watch-trial-1.patch
cd /tmp/k1/reh
git apply $B; rc=$?; echo "$T BOSS PATCH 16 LAID EXIT $rc"
git apply $A; rc=$?; echo "$T ARENA LANDING v5 LAID EXIT $rc"
git apply $W; rc=$?; echo "$T FIGHT WATCH LAID EXIT $rc"
T=$T TRS="$TRS" FB=$FB bash /tmp/k1/o674/chain.sh
cd /tmp/k1/reh; git apply -R $W; rc=$?; echo "$T FIGHT WATCH UNLAID EXIT $rc"
git apply -R $A; rc=$?; echo "$T ARENA LANDING v5 UNLAID EXIT $rc"
git apply -R $B; rc=$?; echo "$T BOSS PATCH 16 UNLAID EXIT $rc"
echo "$T FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8) shots $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
echo "$T ALL DONE"
