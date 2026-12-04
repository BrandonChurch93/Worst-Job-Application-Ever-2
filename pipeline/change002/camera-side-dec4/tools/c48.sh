cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd43*; mkdir -p /tmp/k1/sd430
git checkout HEAD -- src; python3 /tmp/k1/place9j.py 195 495 -130 && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/o9a.py; echo "C48 EDIT EXIT $?"
node pipeline/change002/zz-off.mjs --format preview --frames 8491 --out /tmp/k1/sd430 --off arena-lava,arena-fire-lying,arena-lava-standing,arena-fire-standing,arena-wounds,arena-wreck,emitter-0,emitter-1,emitter-2,emitter-3,emitter-4,emitter-5,boss-look1-fx,stand,finish-fx,key > /tmp/k1/c48-n.log 2>&1; echo "C48 NAMES EXIT $?"
git checkout HEAD -- src; echo "C48 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C48 CHAIN DONE
