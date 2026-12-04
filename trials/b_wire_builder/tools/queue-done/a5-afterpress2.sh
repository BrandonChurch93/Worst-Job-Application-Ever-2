L=/tmp/r10/j18.log
T=/tmp/j16on
TIP=fd89ef45
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd $T || exit 1
[ "$(git -C /tmp/dr rev-parse $TIP:src/app.ts)" = "$(git hash-object src/app.ts)" ] && [ "$(git -C /tmp/dr rev-parse $TIP:src/film-order.json)" = "$(git hash-object src/film-order.json)" ] || { echo "EXIT afterpress2-tree-not-$TIP 1 $(date -u)" >> $L; exit 1; }
cp /tmp/d8/scratch-trace.mjs scratch-trace.mjs && python3 - <<'PY'
p='/tmp/j16on/src/app.ts'
s=open(p).read()
old="    await this.engine.picture(this.shot(pose), { samples: count, frame: ownFrame(played) + 1, diagnostic: this.diagnostic })"
assert s.count(old)==1
open(p,'w').write(s.replace(old,"    ;(window as unknown as { __sceneHook?: (s: unknown) => void }).__sceneHook?.(this.view.scene)\n"+old))
PY
echo "EXIT afterpress2-hook-in $? $(date -u)" >> $L
node scratch-trace.mjs --frames 10400 --out /tmp/fl/trace-press2 --format preview --tier draft --dump yes --off ";arena-lava;arena-lava-standing;arena-lava-answer;arena-lava-wave-0,arena-lava-wave-1,arena-lava-wave-2,arena-lava-wave-3,arena-lava-wave-front-0,arena-lava-wave-front-1,arena-lava-wave-front-2,arena-lava-wave-front-3,arena-lava-wave-wall-0,arena-lava-wave-wall-1,arena-lava-wave-wall-2,arena-lava-wave-wall-3,arena-lava-wave-dust;arena-fire-standing;arena-fire-lying;arena-finish;arena-flashes;arena-ground;arena-slab-bodies,arena-pillars" > /tmp/r10/trace-press2.txt 2>&1; echo "EXIT trace-press2($TIP) $? $(date -u)" >> $L
git -C /tmp/dr show $TIP:src/app.ts > src/app.ts.tmpx && mv src/app.ts.tmpx src/app.ts; [ "$(git -C /tmp/dr rev-parse $TIP:src/app.ts)" = "$(git hash-object src/app.ts)" ]; echo "EXIT afterpress2-hook-out $? $(date -u)" >> $L
