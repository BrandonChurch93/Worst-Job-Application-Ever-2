cd /home/user/workspace/wja
run() { rm -rf /tmp/k1/t_$1; mkdir -p /tmp/k1/t_$1; node pipeline/change002/camera-frames.mjs --frames 9858 --out /tmp/k1/t_$1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
hide() { f=$1; v=$2; n=$(grep -n "^  const $v = new THREE\." $f | head -1 | cut -d: -f1); [ -z "$n" ] && { echo "NOLINE $v"; return; }; sed -i "${n}a\\  $v.layers.set(31)" $f; git diff --stat | tail -1; run $v; git checkout -q $f; }
sed -i 's/, 0.0 ) \* 2.6 );/, 0.0 ) * 0.0 );/' src/arena/ground.ts; git diff --stat | tail -1; run bend; git checkout -q src/arena/ground.ts
hide src/boss/finish/quake.ts arcs
hide src/boss/finish/quake.ts crater
git status --short | grep -v "^??"
echo CHAIN DONE
