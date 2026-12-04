L=/tmp/r10/j18.log; cd /tmp/j16on
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
for s in five-outside-the-boss:9403 verifyRest-alone:10676 powerUp-alone:10610 fightLong-alone:13276; do
n=${s%%:*}; f=${s##*:}; rm -rf /tmp/fl/gr-$n
cp /tmp/r10/sw/probe-$n.json src/film-order.json
node scratch-frames.mjs --frames $f --out /tmp/fl/gr-$n --format preview --tier draft > /tmp/r10/gr-$n.txt 2>&1; echo "EXIT gr-$n(a4eee659,switches $n,played $f = file frame 10360,fresh session,draft) $? $(date -u)" >> $L
done
cp /tmp/r10/sw/off-j23.json src/film-order.json; cmp -s src/film-order.json /tmp/r10/sw/off-j23.json; echo "EXIT gr-overlay-restored-off $? $(date -u)" >> $L
