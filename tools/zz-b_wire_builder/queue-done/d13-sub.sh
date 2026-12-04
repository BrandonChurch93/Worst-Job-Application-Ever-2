L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/j16on
[ "$($G rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; r=$?; echo "EXIT sub-tip-switches-off-as-committed $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
rm -rf /tmp/fl/sub-tip /tmp/fl/sub-cb
node scratch-frames.mjs --frames 10106 --out /tmp/fl/sub-tip --format preview --tier draft > /tmp/r10/sub-tip.txt 2>&1; echo "EXIT sub-tip($TIP,all-switches-off,film-frame-10106-alone,fresh-session,draft) $? $(date -u)" >> $L
cd /tmp/wjae-j13
node /tmp/fl/sf-cb.mjs --frames 10106 --out /tmp/fl/sub-cb --format preview --tier draft > /tmp/r10/sub-cb.txt 2>&1; echo "EXIT sub-cb(cb4be3a6,no-switch,film-frame-10106-alone,fresh-session,draft) $? $(date -u)" >> $L
python3 /tmp/fl/cmpbox.py /tmp/fl/sub-cb /tmp/fl/sub-tip > /tmp/r10/sub.cmp 2>&1; echo "EXIT sub-cmp(whole picture) $? $(date -u)" >> $L
