L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || { echo "EXIT drag-tree-not-clean 1 $(date -u)" >> $L; exit 1; }
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
rm -rf /tmp/fl/drag-a /tmp/fl/drag-b /tmp/fl/drag-a1
node scratch-frames.mjs --frames 6048 --out /tmp/fl/drag-a --format preview --tier draft > /tmp/r10/drag-a.txt 2>&1; echo "EXIT drag-a($TIP,seven-and-wait,fresh-session-6048-alone,draft) $? $(date -u)" >> $L
node scratch-frames.mjs --frames 6044,6048 --out /tmp/fl/drag-b --format preview --tier draft > /tmp/r10/drag-b.txt 2>&1; echo "EXIT drag-b($TIP,seven-and-wait,fresh-session-6044-then-6048,draft) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT drag-tree-restored $? $(date -u)" >> $L
mkdir -p /tmp/fl/drag-b1; cp /tmp/fl/drag-b/f006048.png /tmp/fl/drag-b1/
python3 /tmp/fl/cmpbox.py /tmp/fl/drag-a /tmp/fl/drag-b1 > /tmp/r10/drag-ab.cmp 2>&1; echo "EXIT drag-ab-cmp $? $(date -u)" >> $L
