cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
run() { rm -rf $1; mkdir -p $1; node pipeline/change002/camera-frames.mjs --frames 9858 --out $1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"; }
run /tmp/k1/q0
sed -i 's/      crack.visible = grow > 1/      crack.visible = false/' src/boss/finish/quake.ts; git diff --stat | tail -1
run /tmp/k1/q1
git checkout src/boss/finish/quake.ts
sed -i 's/      arcs.visible = e > 0/      arcs.visible = false/' src/boss/finish/quake.ts; git diff --stat | tail -1
run /tmp/k1/q2
git checkout src/boss/finish/quake.ts
git status --short | grep -v "^??"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
