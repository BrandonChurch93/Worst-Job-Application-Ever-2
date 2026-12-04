cd /tmp/k1wt
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
node pipeline/change002/camera-live.mjs --only hold --level high --tag $1 --raw /tmp/k1/live-$1 --draws 5
echo "LIVE EXIT $?"
echo "END $(date -u +%H:%M:%SZ)"
echo "CHAIN DONE"
