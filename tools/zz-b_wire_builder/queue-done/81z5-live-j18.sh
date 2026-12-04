avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/j16on
A=6,15,24,27.5,30,33,36,38,41,45,50
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-j18 --format preview > /tmp/r10/live-j18.txt 2>&1; echo "EXIT live-j18-off $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-gated /tmp/fl/live-j18 > /tmp/r10/live-j18.cmp 2>&1; echo "EXIT live-j18-off-cmp $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-kept.json src/film-order.json
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-j18-seven --format preview > /tmp/r10/live-j18-seven.txt 2>&1; echo "EXIT live-j18-seven $? $(date -u)" >> $L
cp /tmp/r10/sw/off.json src/film-order.json
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-gated /tmp/fl/live-j18-seven > /tmp/r10/live-j18-seven.cmp 2>&1; echo "EXIT live-j18-seven-cmp $? $(date -u)" >> $L
echo "RESTORED $(md5sum < src/film-order.json) $(date -u)" >> $L
