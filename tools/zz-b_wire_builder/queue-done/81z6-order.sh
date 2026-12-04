avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/j16on
F=7279,7300,7400,7500,7600,7640,7644
node scratch-frames.mjs --frames $F --out /tmp/fl/ord-asc --format preview --tier draft > /tmp/r10/ord-asc.txt 2>&1; echo "EXIT ord-asc $? $(date -u)" >> $L
node scratch-frames.mjs --frames 7644,7640,7600,7500,7400,7300,7279 --out /tmp/fl/ord-desc --format preview --tier draft > /tmp/r10/ord-desc.txt 2>&1; echo "EXIT ord-desc $? $(date -u)" >> $L
node scratch-frames.mjs --frames 9000,7640,7300 --out /tmp/fl/ord-after --format preview --tier draft > /tmp/r10/ord-after.txt 2>&1; echo "EXIT ord-after $? $(date -u)" >> $L
for f in 7300 7500 7640 7644; do node scratch-frames.mjs --frames $f --out /tmp/fl/ord-alone --format preview --tier draft >> /tmp/r10/ord-alone.txt 2>&1; echo "EXIT ord-alone-$f $? $(date -u)" >> $L; done
