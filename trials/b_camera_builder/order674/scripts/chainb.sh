cd /tmp/k1/reh
P=/home/user/.perplexity/attachments/7d43c9d2a0004c058eb4a1e061590480/order674-boss-fall-trial-1.patch
git apply $P; rc=$?; echo "$T BOSS PATCH LAID EXIT $rc"
T=$T TRS="$TRS" FB=$FB bash /tmp/k1/o674/chain.sh
cd /tmp/k1/reh; git apply -R $P; rc=$?; echo "$T BOSS PATCH UNLAID EXIT $rc"
echo "$T FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "$T ALL DONE"
