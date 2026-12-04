cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C163 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C163 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C163 HOOK EXIT $?"
cp /tmp/k1/zz-kids.mjs pipeline/change002/
rm -rf /tmp/k1/sd1027 /tmp/k1/sd1028
node pipeline/change002/zz-kids.mjs --frames 9563 --from 0.0.0.4.0.5 --named stand,power-crater --box 455,405,535,440 --out /tmp/k1/sd1027 > /tmp/k1/c163-before.log 2>&1; echo "C163 BEFORE EXIT $? $(date -u)"
P1=/home/user/.perplexity/attachments/11bf8ad25d5240c2abef25bc9349419d/crater-fight-on-cb4be3a6.patch
P2=/home/user/.perplexity/attachments/610f164e827d4d63aaa6909bdb11a4cd/crater-walk-own-on-6f0c1c05.patch
md5sum $P1 $P2 | cut -c1-32
git apply $P1; echo "C163 CRATER PATCH EXIT $?"
git apply $P2; echo "C163 WALK PATCH EXIT $?"
sed -i 's/^const HOME: V3 = \[0, -110, 0\]$/export const HOME: V3 = [0, -110, 0]/' src/boss/film/shots.ts; grep -c "^export const HOME: V3" src/boss/film/shots.ts
npx tsc --noEmit -p . > /tmp/k1/c163-tsc.log 2>&1; echo "C163 TSC EXIT $?"; head -5 /tmp/k1/c163-tsc.log | cut -c1-300
node pipeline/change002/zz-kids.mjs --frames 9563 --from 0.0.0.4.0.5 --named stand,power-crater --box 455,405,535,440 --out /tmp/k1/sd1028 > /tmp/k1/c163-after.log 2>&1; echo "C163 AFTER EXIT $? $(date -u)"
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json src/shell/view.ts src/boss/finish/crater.ts src/cursor/act/aura.ts; rm -f pipeline/change002/zz-kids.mjs
echo "C163 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C163 SHOTS BACK EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C163 CHAIN DONE
