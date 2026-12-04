L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
FILES="src/boss/film/shots.ts src/boss/film/path.ts"
PR=/home/user/.perplexity/attachments/6d5c8dd5214f40278f6a0f126b3493ea/wreck-probe-round2-lens-readers.test.ts
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES tests/k-fight-lens.test.ts src/film-order.json src/app.ts src/film/cut.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; echo "EXIT b9-trees-are-$TIP $ok $(date -u)" >> $L; [ $ok = 0 ] || exit 1
cd /tmp/j16on
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-frames.mjs --frames 3230,3300,3360 --out /tmp/fl/clk-a --format preview --tier draft > /tmp/r10/clk-a.txt 2>&1; echo "EXIT clock-order-a($TIP,seven-and-wait,3230,3300,3360) $? $(date -u)" >> $L
node scratch-frames.mjs --frames 3360,3230,3300 --out /tmp/fl/clk-b --format preview --tier draft > /tmp/r10/clk-b.txt 2>&1; echo "EXIT clock-order-b($TIP,seven-and-wait,3360,3230,3300) $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
python3 /tmp/fl/cmpbox.py /tmp/fl/clk-a /tmp/fl/clk-b > /tmp/r10/clk-ab.cmp 2>&1; echo "EXIT clock-order-cmp $? $(date -u)" >> $L
ok=0; for T in /tmp/int /tmp/j16on; do for f in $FILES tests/k-fight-lens.test.ts src/film-order.json src/app.ts src/film/cut.ts; do [ "$($G rev-parse $TIP:$f)" = "$(cd $T && git hash-object $f)" ] || ok=1; done; done; [ -e /tmp/int/tests/zz-r2.test.ts ] && ok=1; echo "EXIT b9-trees-restored-$TIP $ok $(date -u)" >> $L
