cd /home/user/workspace/wja
run() { rm -rf /tmp/k1/t_$1; mkdir -p /tmp/k1/t_$1; node pipeline/change002/camera-frames.mjs --frames 9858 --out /tmp/k1/t_$1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
add() { f=$1; v=$2; n=$(grep -n "^  const $v = new THREE\." $f | head -1 | cut -d: -f1); [ -z "$n" ] && { echo "NOLINE $v"; return; }; sed -i "${n}a\\  $v.layers.set(31)" $f; }
for v in chips smoke shadows; do add src/arena/finish.ts $v; done; git diff --stat | tail -1; run afinish; git checkout -q src/arena/finish.ts
for v in glow ball flare beam; do add src/boss/finish/fx.ts $v; done; git diff --stat | tail -1; run fxcore; git checkout -q src/boss/finish/fx.ts
for v in tubeFar tubeNear; do add src/boss/finish/tube.ts $v; done; git diff --stat | tail -1; run tubes; git checkout -q src/boss/finish/tube.ts
for v in lumps slabs; do add src/boss/finish/quake.ts $v; done; git diff --stat | tail -1; run rocks; git checkout -q src/boss/finish/quake.ts
git status --short | grep -v "^??"
echo CHAIN DONE
