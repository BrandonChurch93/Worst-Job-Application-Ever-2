cd /tmp/k1/reh
P=/home/user/.perplexity/attachments/ae9c5abbb02f4c9d9ab5d3050c56bdfa/order674-boss-fall-trial-4.patch
git apply $P; rc=$?; echo "$T BOSS PATCH 4 LAID EXIT $rc"
T=$T TRS="$TRS" FB=$FB bash /tmp/k1/o674/chain.sh
cd /tmp/k1/reh; git apply -R $P; rc=$?; echo "$T BOSS PATCH 4 UNLAID EXIT $rc"
echo "$T FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "$T ALL DONE"
