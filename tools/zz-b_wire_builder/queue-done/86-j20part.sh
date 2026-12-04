avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j20.txt 2>&1; echo "EXIT tsc-j20 $? $(date -u)" >> $L
cd /tmp/int && npx vitest run $(cat /tmp/r10/j20-list.txt) > /tmp/r10/j20-part.txt 2>&1; echo "EXIT j20-part $? $(date -u)" >> $L
