cd /home/user/workspace/wja
echo "START $(git rev-parse --short=8 HEAD)"
run() { rm -rf /tmp/k1/t_$1; mkdir -p /tmp/k1/t_$1; node pipeline/change002/camera-frames.mjs --frames 9858 --out /tmp/k1/t_$1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
run base
hide() { f=$1; v=$2; n=$(grep -n "^  const $v = new THREE\." $f | head -1 | cut -d: -f1); [ -z "$n" ] && { echo "NOLINE $v"; return; }; sed -i "${n}a\\  $v.layers.set(31)" $f; git diff --stat | tail -1; run $v; git checkout -q $f; }
for v in flames marks tear press struck puffs sunk; do hide src/boss/finish/fx.ts $v; done
for v in grit ring; do hide src/boss/finish/quake.ts $v; done
for v in tongues tubeGlow; do hide src/boss/finish/tube.ts $v; done
git status --short | grep -v "^??"
echo CHAIN DONE
