cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
python3 /tmp/k1/o1edit.py; echo "APPLY EXIT $?"; git diff --stat | tail -1
EXTRA="tests/k-fissures.test.ts tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/k-film-cues.test.ts tests/c8s-roomlight.test.ts tests/c8s-sky.test.ts tests/k-film-path.test.ts tests/k-beam.test.ts tests/k-bar.test.ts tests/k-accumulator.test.ts tests/k-darts.test.ts tests/b-boss-bar.test.ts tests/c8s-boss-bar-clear.test.ts tests/c8s-fight-page.test.ts tests/c8s-wire.test.ts" bash /tmp/k1/t16.sh > /tmp/k1/t35.log 2>&1
grep -E "TEST EXIT|TSC EXIT|Test Files|Tests " /tmp/k1/t35.log
echo "MID1 $(date -u +%H:%M:%SZ)"
bash /tmp/k1/af.sh > /tmp/k1/af35.log 2>&1
grep -E "FRAMES EXIT" /tmp/k1/af35.log; tail -4 /tmp/k1/af35.log
echo "MID2 $(date -u +%H:%M:%SZ)"
rm -rf /tmp/k1/sd168; mkdir -p /tmp/k1/sd168
node pipeline/change002/camera-frames.mjs --frames 10120,10250 --out /tmp/k1/sd168 --tier draft > /tmp/k1/o4a.log 2>&1; echo "TAIL MEND DRAFT EXIT $?"; grep "^frame" /tmp/k1/o4a.log
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
