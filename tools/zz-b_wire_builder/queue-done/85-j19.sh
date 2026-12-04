avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> /tmp/r10/j18.log; exit 9; }
L=/tmp/r10/j18.log
cd /tmp/int && npx tsc --noEmit -p . > /tmp/r10/tsc-j19.txt 2>&1; echo "EXIT tsc-j19 $? $(date -u)" >> $L
cd /tmp/j16on && node scratch-frames.mjs --frames 10078,10108,10110,10114,10118,10130,10140,10150,10170,10190,10200,10210,10230,10240,10250,10260,10270,10280,10290,10300,10310,10320,10330,10340,10350,10360,10370,10380,10390,10400,10411,10412,10413,10420,10430 --out /tmp/fl/j19-walk --format preview --tier draft > /tmp/r10/j19-walk.txt 2>&1; echo "EXIT j19-walk $? $(date -u)" >> $L
