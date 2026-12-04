cd /home/user/workspace/wja
run() { rm -rf /tmp/k1/t_$1; mkdir -p /tmp/k1/t_$1; node pipeline/change002/camera-frames.mjs --frames 9858 --out /tmp/k1/t_$1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
sed -i 's/vec3( 0.3, 0.52, 1.25 ) \* arenaCold/vec3( 0.0 ) * arenaCold/; s/vec3( 0.5, 0.72, 1.3 ) \* arenaCold/vec3( 0.0 ) * arenaCold/' src/arena/ground.ts; git diff --stat | tail -1; run wash; git checkout -q src/arena/ground.ts
git status --short | grep -v "^??"
echo CHAIN DONE
