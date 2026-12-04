avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j23.txt 2>&1; echo "EXIT tsc-j23(89c9f672) $? $(date -u)" >> $L
echo "suite-j23 start $(date -u) tip 89c9f672 film-order $(md5sum < /tmp/int/src/film-order.json)" > /tmp/r10/suite-j23.start
cd /tmp/int && npx vitest run > /tmp/r10/suite-j23.txt 2>&1; echo "EXIT suite-j23 $? $(date -u)" | tee /tmp/r10/suite-j23.exit >> $L
cd /tmp/j16on
A=6,15,24,27.5,30,33,36,38,41,45,50
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-j23 --format preview > /tmp/r10/live-j23.txt 2>&1; echo "EXIT live-j23-off $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-gated /tmp/fl/live-j23 > /tmp/r10/live-j23.cmp 2>&1; echo "EXIT live-j23-off-cmp $? $(date -u)" >> $L
cp /tmp/r10/sw/seven-kept-j23.json src/film-order.json
node scratch-live.mjs --at $A --live high --out /tmp/fl/live-j23-seven --format preview > /tmp/r10/live-j23-seven.txt 2>&1; echo "EXIT live-j23-seven $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-gated /tmp/fl/live-j23-seven > /tmp/r10/live-j23-seven.cmp 2>&1; echo "EXIT live-j23-seven-cmp $? $(date -u)" >> $L
echo "RESTORED $(md5sum < src/film-order.json) $(date -u)" >> $L
