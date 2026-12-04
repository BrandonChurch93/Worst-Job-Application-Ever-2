cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
one() { rm -rf $1; mkdir -p $1; node pipeline/change002/camera-frames.mjs --frames 9476,9509 --out $1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
sed -i 's/      object.visible = f !== undefined \&\& f.k > 0.01/      object.visible = false/' src/cursor/stand/flame.ts
git diff --stat -- src/cursor/stand/flame.ts | tail -1
one /tmp/k1/ownB
git checkout -q -- src/cursor/stand/flame.ts
sed -i 's/      jet.mesh.visible = jet.glow.visible = up > 0.01/      jet.mesh.visible = jet.glow.visible = false/' src/arena/lava/index.ts
git diff --stat -- src/arena/lava/index.ts | tail -1
one /tmp/k1/ownC
git checkout -q -- src/arena/lava/index.ts
sed -i 's/      flames.visible = t2 > 0$/      flames.visible = false/' src/arena/lava/fire.ts
git diff --stat -- src/arena/lava/fire.ts | tail -1
one /tmp/k1/ownD
git checkout -q -- src/arena/lava/fire.ts
git status --short | grep -v zz-
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
