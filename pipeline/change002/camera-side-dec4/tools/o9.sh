cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd172 /tmp/k1/sd173 /tmp/k1/sd174 /tmp/k1/sd175; mkdir -p /tmp/k1/sd172 /tmp/k1/sd173 /tmp/k1/sd174 /tmp/k1/sd175
node pipeline/change002/zz-cuts.mjs --format preview --frames 9667,9668,9669,9670,9672,9676 --out /tmp/k1/sd172 --tier draft > /tmp/k1/o9a.log 2>&1; echo "FACE DRAFT EXIT $?"
rm -rf /tmp/k1/sd176; mkdir -p /tmp/k1/sd176
node pipeline/change002/camera-frames.mjs --frames 9250,9300,9350,9400,9450,9500 --out /tmp/k1/sd176 --tier draft > /tmp/k1/o9e.log 2>&1; echo "WORD ASIS DRAFT EXIT $?"
python3 /tmp/k1/o9a.py; echo "HOOK EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-off.mjs --frames 9900 --off arena-wounds,arena-ground --out /tmp/k1/sd173 > /tmp/k1/o9b.log 2>&1; echo "OFF DRAFT EXIT $?"; grep -E "^(off|scenes)" /tmp/k1/o9b.log
git checkout HEAD -- src/shell/view.ts; echo "RESTORE1 EXIT $?"
python3 /tmp/k1/o9b.py; echo "CUT LATER EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 9306,9307,9308 --out /tmp/k1/sd174 --tier final > /tmp/k1/o9c.log 2>&1; echo "CUT LATER FINAL EXIT $?"; grep "^frame" /tmp/k1/o9c.log
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE2 EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo O9 CHAIN DONE
