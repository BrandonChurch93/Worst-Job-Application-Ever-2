cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
python3 /tmp/k1/o2edit.py; echo "EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-probe.mjs --control 8076 --frames $(cat /tmp/k1/probeframes.txt) --out /tmp/k1/probe.json 2>&1 | grep -v "^$" | cut -c1-300; echo "PROBE EXIT ${PIPESTATUS[0]}"
git checkout HEAD -- src/boss/film/screen.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
