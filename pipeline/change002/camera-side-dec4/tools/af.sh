cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git status --short | grep -v zz- | wc -l) changed"
node pipeline/change002/zz-arena-frames.mjs --base /tmp/basewt > /tmp/k1/af.out 2>&1; echo "FRAMES EXIT $?" >> /tmp/k1/af.out
cat /tmp/k1/af.out
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
