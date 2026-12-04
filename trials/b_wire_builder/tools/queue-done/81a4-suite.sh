avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail" > /tmp/r10/suite-j17.exit; exit 9; }
echo "suite-j17 start $(date -u) tip $(git -C /tmp/dr rev-parse HEAD)" > /tmp/r10/suite-j17.start
bash /tmp/r10/suite-j17.sh
