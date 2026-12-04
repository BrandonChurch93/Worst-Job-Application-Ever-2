avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/j16on
node scratch-frames.mjs --frames 7000,7640,7300 --out /tmp/fl/ord-pin --format preview --tier draft > /tmp/r10/ord-pin.txt 2>&1; echo "EXIT ord-pin $? $(date -u)" >> $L
node scratch-frames.mjs --frames 10800,7644,7500 --out /tmp/fl/ord-dec --format preview --tier draft > /tmp/r10/ord-dec.txt 2>&1; echo "EXIT ord-dec $? $(date -u)" >> $L
node scratch-frames.mjs --frames 1500,7600,7279 --out /tmp/fl/ord-s1 --format preview --tier draft > /tmp/r10/ord-s1.txt 2>&1; echo "EXIT ord-s1 $? $(date -u)" >> $L
