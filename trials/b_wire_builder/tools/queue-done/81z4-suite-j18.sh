avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
cd /tmp/int && npx tsc --noEmit > /tmp/r10/tsc-j18.txt 2>&1; echo "EXIT tsc-j18 $? $(date -u)" >> /tmp/r10/j18.log
echo "suite-j18 start $(date -u) tip $(git -C /tmp/dr rev-parse HEAD)" > /tmp/r10/suite-j18.start
bash /tmp/r10/suite-j18.sh
