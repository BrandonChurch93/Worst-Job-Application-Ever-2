cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
one() { rm -rf $1; mkdir -p $1; node pipeline/change002/camera-frames.mjs --frames 9476,9509 --out $1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} $1"; }
one /tmp/k1/ownA
sed -i 's/      flames\[i\]!.visible = burning \&\& heat > 0/      flames[i]!.visible = false/' src/boss/look1/marks.ts
git diff --stat -- src/boss/look1/marks.ts | tail -1
one /tmp/k1/ownE
git checkout -q -- src/boss/look1/marks.ts
git status --short | grep -v zz-
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
