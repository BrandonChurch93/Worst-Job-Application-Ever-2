cd /tmp/k1/reh
git apply /home/user/.perplexity/attachments/0eccdecd43f54ca6b5c11b4073094b95/order674-boss-fall-trial-9.patch; rc=$?; echo "$T BOSS PATCH 9 LAID EXIT $rc"
git apply /home/user/.perplexity/attachments/ee58d2e3044f42d581c06d4c63d2f40e/order674-fight-watch-trial-1.patch; rc=$?; echo "$T FIGHT WATCH LAID EXIT $rc"
T=$T TRS="$TRS" FB=$FB bash /tmp/k1/o674/chain.sh
cd /tmp/k1/reh; git apply -R /home/user/.perplexity/attachments/ee58d2e3044f42d581c06d4c63d2f40e/order674-fight-watch-trial-1.patch; rc=$?; echo "$T FIGHT WATCH UNLAID EXIT $rc"
git apply -R /home/user/.perplexity/attachments/0eccdecd43f54ca6b5c11b4073094b95/order674-boss-fall-trial-9.patch; rc=$?; echo "$T BOSS PATCH 9 UNLAID EXIT $rc"
echo "$T FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8) shots $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
echo "$T ALL DONE"
