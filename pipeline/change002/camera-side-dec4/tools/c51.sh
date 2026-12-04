cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd46*; mkdir -p /tmp/k1/sd460 /tmp/k1/sd461 /tmp/k1/sd462
for v in "0 -30" "1 -15"; do set -- $v
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 $2 && python3 /tmp/k1/close9.py 80; echo "C51 EDIT $2 EXIT $?"
git diff > /tmp/k1/item9-trial12-az$2.diff
node pipeline/change002/zz-cuts.mjs --format preview --frames 8452,8485,8515 --out /tmp/k1/sd46$1 --tier draft > /tmp/k1/c51-$1.log 2>&1; echo "C51 PREVIEW $2 EXIT $?"
done
python3 /tmp/k1/o9a.py; echo "C51 HOOK EXIT $?"
node pipeline/change002/zz-off.mjs --format preview --frames 8515 --out /tmp/k1/sd462 --off wounds-slab-0,wounds-slab-1,wounds-slab-2,wounds-slab-3,wounds-slab-4,wounds-slab-5,wounds-slab-6,wounds-slab-7,wounds-slab-8,arena-slab-bodies,arena-wreck > /tmp/k1/c51-n.log 2>&1; echo "C51 OFF EXIT $?"
git checkout HEAD -- src; echo "C51 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C51 CHAIN DONE
