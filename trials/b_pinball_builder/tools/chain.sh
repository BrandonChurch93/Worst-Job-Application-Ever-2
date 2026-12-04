cd /home/user/workspace/wjae
npx tsc --noEmit -p . ; echo "TSC EXIT $?"
node pipeline/change002/pinball-events.mjs --check | tail -1 | cut -c1-200; echo "EVENTS EXIT ${PIPESTATUS[0]}"
rm -rf /tmp/px-m; node pipeline/change002/pinball-frames.mjs --at 0,0.2,0.4,0.6,0.8,0.9833,41,41.2,41.4,41.6,41.8,41.9833 --format preview --name px --tiles /tmp/px-m | tail -1; echo "FRAMES RENDER EXIT ${PIPESTATUS[0]}"
python3 /tmp/pxcmp.py /tmp/px-base /tmp/px-m | grep -c "differing pixels 0"
node pipeline/change002/pinball-live-same.mjs --seconds 75 > /tmp/live-now.txt; echo "LIVE EXIT $?"; tail -1 /tmp/live-now.txt; diff /tmp/live-base.txt /tmp/live-now.txt | wc -l
node pipeline/change002/pinball-arrow.mjs --from 35 --to 38 --over 9 | tail -1; echo "ARROW EXIT ${PIPESTATUS[0]}"
