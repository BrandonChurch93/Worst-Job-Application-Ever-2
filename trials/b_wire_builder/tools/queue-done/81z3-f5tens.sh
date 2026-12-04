avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
set -o pipefail
L=/tmp/fl/mend.log
cd /tmp/f5 && node scratch-frames.mjs --frames 10280,10300,10320,10340,10360,10380,10390,10400 --out /tmp/fl/mend-f5 --format preview --tier draft >> $L 2>&1; echo "EXIT mend-f5-tens2 $? $(date -u)" >> $L
