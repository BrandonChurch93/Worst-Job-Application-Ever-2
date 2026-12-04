cd /home/user/workspace/wja
run() { rm -rf /tmp/k1/t_$1; mkdir -p /tmp/k1/t_$1; node pipeline/change002/camera-frames.mjs --frames 9858 --out /tmp/k1/t_$1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
add() { f=$1; v=$2; n=$(grep -n "^  const $v = " $f | head -1 | cut -d: -f1); [ -z "$n" ] && { echo "NOLINE $v"; return; }; sed -i "${n}a\\  $v.layers.set(31)" $f; }
for v in cracks hair; do add src/arena/ground.ts $v; done; git diff --stat | tail -1; run gcracks; git checkout -q src/arena/ground.ts
sed -i 's/arenaEmber \* mix( vec3( 1.9/0.0 * arenaEmber * mix( vec3( 1.9/; s/texture2D( arenaSpill, vArenaUv ).r;/texture2D( arenaSpill, vArenaUv ).r * 0.0;/' src/arena/ground.ts; git diff --stat | tail -1; run ember; git checkout -q src/arena/ground.ts
for v in sparks flashes smoke band; do add src/arena/wreck.ts $v; done; git diff --stat | tail -1; run wreckfx; git checkout -q src/arena/wreck.ts
git status --short | grep -v "^??"
echo CHAIN DONE
