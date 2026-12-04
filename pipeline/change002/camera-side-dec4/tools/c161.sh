cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
P=/home/user/.perplexity/attachments/11bf8ad25d5240c2abef25bc9349419d/crater-fight-on-cb4be3a6.patch
md5sum $P | cut -c1-32
git apply $P; echo "C161 CRATER PATCH EXIT $?"
python3 /tmp/k1/lon.py; echo "C161 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C161 HOOK EXIT $?"
cp /tmp/k1/zz-own.mjs pipeline/change002/zz-own.mjs
rm -rf /tmp/k1/sd1022
node pipeline/change002/zz-own.mjs --frames 9629 --box 372,378,444,432 --out /tmp/k1/sd1022 > /tmp/k1/c161-own.log 2>&1; echo "C161 OWN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts src/boss/finish/crater.ts src/cursor/act/aura.ts; rm -f pipeline/change002/zz-own.mjs
echo "C161 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C161 CHAIN DONE
