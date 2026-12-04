cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C159 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C159 HOOK EXIT $?"
cp /tmp/k1/zz-state.mjs pipeline/change002/zz-state.mjs
rm -rf /tmp/k1/st-alone /tmp/k1/st-run
node pipeline/change002/zz-state.mjs --frames 9560 --out /tmp/k1/st-alone > /tmp/k1/c159-alone.log 2>&1; echo "C159 ALONE EXIT $? $(date -u)"
node pipeline/change002/zz-state.mjs --frames 9556,9557,9558,9559,9560 --out /tmp/k1/st-run > /tmp/k1/c159-run.log 2>&1; echo "C159 RUN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-state.mjs
echo "C159 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C159 CHAIN DONE
