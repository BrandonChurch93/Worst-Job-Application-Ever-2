cd /tmp/k1/wa9
BP=/home/user/.perplexity/attachments/7ad1f67f7ff54d8eacc02313056373ac/boss-alone-on-6a91bab6.patch
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C164 SHOTS IS KEEP EXIT $?"
md5sum $BP | cut -c1-32
git apply $BP; echo "C164 BOSS PATCH EXIT $?"
python3 /tmp/k1/lon.py; echo "C164 LON EXIT $?"
cp /tmp/k1/zz-run.mjs pipeline/change002/
rm -rf /tmp/k1/pf/G-alone /tmp/k1/pf/G-run4 /tmp/k1/pf/G-run126
node pipeline/change002/zz-run.mjs --run 9560-9560 --out /tmp/k1/pf/G-alone > /tmp/k1/c164-alone.log 2>&1; echo "C164 ALONE EXIT $? $(date -u)"
node pipeline/change002/zz-run.mjs --run 9557-9560 --out /tmp/k1/pf/G-run4 > /tmp/k1/c164-run4.log 2>&1; echo "C164 RUN4 EXIT $? $(date -u)"
node pipeline/change002/zz-run.mjs --run 9434-9560 --out /tmp/k1/pf/G-run126 > /tmp/k1/c164-run126.log 2>&1; echo "C164 RUN126 EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-run.mjs
git apply -R $BP; echo "C164 BOSS PATCH OFF EXIT $?"
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C164 SHOTS BACK EXIT $?"
echo "C164 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C164 CHAIN DONE
