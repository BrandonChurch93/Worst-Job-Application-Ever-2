cd /tmp/k1/reh
P=/tmp/k1/camera-NEW-first-cut-on-8cb12ad3.patch
B=/home/user/.perplexity/attachments/fefc0bcb633b45dd8823bd8be43ecefe/boss-answers-scratch-for-fight.diff
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "$T NEW LAID EXIT $?"
rm -rf /tmp/k1/sd1099 /tmp/k1/sd1100
node /tmp/share/slice4.mjs /tmp/k1/sd1099 9867 11184 1317 10803 0 > /tmp/k1/$T-a.log 2>&1; echo "$T DRAW WITHOUT BOSS EXIT $? $(date -u +%H:%M:%SZ)"
git apply $B; echo "$T BOSS LAID EXIT $?"
node /tmp/share/slice4.mjs /tmp/k1/sd1100 9867 11184 1317 10803 0 > /tmp/k1/$T-b.log 2>&1; echo "$T DRAW WITH BOSS EXIT $? $(date -u +%H:%M:%SZ)"
git apply -R $B; echo "$T BOSS UNLAID EXIT $?"
git apply -R $P; echo "$T NEW UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
