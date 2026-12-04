B=/home/user/.perplexity/attachments/4a8d269269774d1d9c38679dc7153cef/order674-boss-fall-trial-16.patch
A=/home/user/.perplexity/attachments/a248bc197b82471b950d447fcea176e3/arena-674-landing-v5-on-bd814772.patch
W=/home/user/.perplexity/attachments/ee58d2e3044f42d581c06d4c63d2f40e/order674-fight-watch-trial-1.patch
cd /tmp/k1/reh
git apply $B; rc=$?; echo "p46 BOSS PATCH 16 LAID EXIT $rc"
git apply $A; rc=$?; echo "p46 ARENA LANDING v5 LAID EXIT $rc"
git apply $W; rc=$?; echo "p46 FIGHT WATCH LAID EXIT $rc"
cp /tmp/k1/o674/shots-tY7.ts src/boss/film/shots.ts
free=$(df -BM --output=avail /tmp | tail -1 | tr -dc 0-9); echo "p46 free $free"
if [ "$free" -ge 850 ]; then
cp src/boss/look1/marks.ts /tmp/k1/o674/zz-marks.keep
sed -i 's/\.\.\.burns, \.\.\.flames, /...burns, /' src/boss/look1/marks.ts
echo "p46 EDIT marks left $(grep -c '\.\.\.burns, \.\.\.flames, ' src/boss/look1/marks.ts)"
node /tmp/k1/o674/slist2.mjs /tmp/k1/o674/p46-hid 11690 > /tmp/k1/o674/p46-hid.log 2>&1; rc=$?; echo "p46 DRAW hid EXIT $rc $(date -u +%H:%M:%SZ)"
cp /tmp/k1/o674/zz-marks.keep src/boss/look1/marks.ts
fi
git checkout -- src/boss/film/shots.ts; rc=$?; echo "p46 RESTORE EXIT $rc"
git apply -R $W; rc=$?; echo "p46 FIGHT WATCH UNLAID EXIT $rc"
git apply -R $A; rc=$?; echo "p46 ARENA LANDING v5 UNLAID EXIT $rc"
git apply -R $B; rc=$?; echo "p46 BOSS PATCH 16 UNLAID EXIT $rc"
echo "p46 FINAL: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8) shots $(md5sum < src/boss/film/shots.ts | cut -c1-8) $(date -u +%H:%M:%SZ)"
echo "p46 ALL DONE"
