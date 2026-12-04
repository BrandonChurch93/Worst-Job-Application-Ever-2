cd /tmp/d2
node scratch-time.mjs --frames 9037,9149,10092,6000 --format preview --tiers draft,review > /tmp/r10/time-preview.log 2>&1
echo "EXIT time-preview $? $(date -u)" >> /tmp/r10/time-preview.log
node scratch-time.mjs --frames 9037,9149,10092,6000 --format hd --tiers draft,review > /tmp/r10/time-hd.log 2>&1
echo "EXIT time-hd $? $(date -u)" >> /tmp/r10/time-hd.log
