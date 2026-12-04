avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/j16on
cp /tmp/r10/sw/seven-kept.json src/film-order.json
node scratch-frames.mjs --frames 6900,7700,8500,8693,9043 --out /tmp/fl/sl-asc --format preview --tier draft > /tmp/r10/sl-asc.txt 2>&1; echo "EXIT sl-asc $? $(date -u)" >> $L
node scratch-frames.mjs --frames 8693,9043 --out /tmp/fl/sl-gap --format preview --tier draft > /tmp/r10/sl-gap.txt 2>&1; echo "EXIT sl-gap $? $(date -u)" >> $L
cp /tmp/r10/sw/off.json src/film-order.json
echo "RESTORED $(md5sum < src/film-order.json) $(date -u)" >> $L
