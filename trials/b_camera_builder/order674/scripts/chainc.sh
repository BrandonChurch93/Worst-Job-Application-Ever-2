cd /tmp/k1/reh
P=/home/user/.perplexity/attachments/1c1ed0f56d3842459efd367fab1cd692/order674-boss-fall-trial-2.patch
git apply $P; rc=$?; echo "$T BOSS PATCH 2 LAID EXIT $rc"
T=$T TRS="$TRS" FB=$FB bash /tmp/k1/o674/chain.sh
cd /tmp/k1/reh; git apply -R $P; rc=$?; echo "$T BOSS PATCH 2 UNLAID EXIT $rc"
echo "$T FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "$T ALL DONE"
