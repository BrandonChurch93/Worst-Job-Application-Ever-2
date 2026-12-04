cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-livecuts.mjs --only hold --level medium --tag $1 --raw /tmp/k1/cuts-$1
echo "CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ)"
echo "CHAIN DONE"
