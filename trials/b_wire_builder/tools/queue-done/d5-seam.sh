L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || { echo "EXIT seam-tree-not-clean 1 $(date -u)" >> $L; exit 1; }
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames 6200,6305,6312,6319 --out /tmp/fl/seam-a --format preview --tier draft > /tmp/r10/seam-a.txt 2>&1; echo "EXIT seam-a($TIP,seven-and-wait,one-session-6200-6305-6312-6319) $? $(date -u)" >> $L
mkdir -p /tmp/fl/seam-b
for n in 6305 6312 6319; do node scratch-frames.mjs --frames $n --out /tmp/fl/seam-b --format preview --tier draft > /tmp/r10/seam-b-$n.txt 2>&1; echo "EXIT seam-b($TIP,seven-and-wait,fresh-session-$n-alone) $? $(date -u)" >> $L; done
cp /tmp/r10/sw/off-j23.json src/film-order.json
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT seam-tree-restored $? $(date -u)" >> $L
rm -f /tmp/fl/seam-a/f006200.png.keep; mkdir -p /tmp/fl/seam-a3; cp /tmp/fl/seam-a/f006305.png /tmp/fl/seam-a/f006312.png /tmp/fl/seam-a/f006319.png /tmp/fl/seam-a3/
python3 /tmp/fl/cmpbox.py /tmp/fl/seam-a3 /tmp/fl/seam-b > /tmp/r10/seam-ab.cmp 2>&1; echo "EXIT seam-ab-cmp $? $(date -u)" >> $L
