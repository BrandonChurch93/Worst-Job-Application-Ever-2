L=/tmp/r10/j18.log
T=/tmp/j16on
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd $T && cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json; echo "EXIT act-overlay-in $? $(date -u)" >> $L
cd $T && node scratch-frames.mjs --frames 5602,5793,13650 --out /tmp/fl/act-j24 --format preview --tier draft > /tmp/r10/act-j24.txt 2>&1; echo "EXIT act-j24 $? $(date -u)" >> $L
cd $T && cp /tmp/r10/sw/off-j23.json src/film-order.json; [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT act-overlay-out $? $(date -u)" >> $L
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd $T && cp /tmp/d8/scratch-trace.mjs scratch-trace.mjs && python3 - <<'PY'
p='/tmp/j16on/src/app.ts'
s=open(p).read()
old="    await this.engine.picture(this.shot(pose), { samples: count, frame: ownFrame(played) + 1, diagnostic: this.diagnostic })"
assert s.count(old)==1
open(p,'w').write(s.replace(old,"    ;(window as unknown as { __sceneHook?: (s: unknown) => void }).__sceneHook?.(this.view.scene)\n"+old))
PY
echo "EXIT trace-hook-in $? $(date -u)" >> $L
cd $T && node scratch-trace.mjs --frames 10250 --out /tmp/fl/trace-j24 --format preview --tier draft --dump yes --off ";arena-wounds;arena-wreck;arena-ground;arena-lava;arena-finish,finish-fx,power-crater;arena-chips;arena-wisps" > /tmp/r10/trace-j24.txt 2>&1; echo "EXIT trace-j24 $? $(date -u)" >> $L
cd $T && git -C /tmp/dr show 6ef8d7ec:src/app.ts > src/app.ts.tmpx && mv src/app.ts.tmpx src/app.ts; [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:src/app.ts)" = "$(git hash-object src/app.ts)" ]; echo "EXIT trace-hook-out $? $(date -u)" >> $L
