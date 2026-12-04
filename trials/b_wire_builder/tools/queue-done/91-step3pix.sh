L=/tmp/r10/j18.log
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/int && node pipeline/change002/pinball-live-same.mjs > /tmp/r10/step3-j24.txt 2>&1; echo "EXIT step3-j24 $? $(date -u)" >> $L
A=1,3,5,8,11
cd /tmp/wjae-j13 && node /tmp/fl/live-still.mjs --page step3 --at $A --live high --out /tmp/fl/s3-cb --format preview > /tmp/r10/s3-cb.txt 2>&1; echo "EXIT s3-cb $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/live-still.mjs --page step3 --at $A --live high --out /tmp/fl/s3-j24 --format preview > /tmp/r10/s3-j24.txt 2>&1; echo "EXIT s3-j24 $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/s3-cb /tmp/fl/s3-j24 > /tmp/r10/s3.cmp 2>&1; echo "EXIT s3-cmp $? $(date -u)" >> $L
