cd /home/user/workspace/wja
cp src/boss/finish/camera.ts /tmp/k1/camera.pre4.ts
sed -i 's/travel: \[0.1, 0.4, 0.815, 1.7\]/travel: [0.05, 0.4, 0.2, 1.7]/' src/boss/finish/tube.ts
i=0
while IFS='|' read -r BA BB AA AB FR; do
  i=$((i+1))
  cp /tmp/k1/camera.pre4.ts src/boss/finish/camera.ts
  python3 - "$BA" "$BB" "$AA" "$AB" <<'P'
import sys,re
p='src/boss/finish/camera.ts'; s=open(p).read().split('\n')
for n,l in enumerate(s):
    if "name: 'behind'" in l:
        l=re.sub(r"a: \{.*?fov: 56 \}, b: \{.*?fov: 56 \}", "a: { %s }, b: { %s }"%(sys.argv[1],sys.argv[2]), l).replace("sharp: [0, 0, 58]","sharp: [150, 1, 52]"); s[n]=l
    if "name: 'room'" in l:
        l=re.sub(r"a: \{.*?fov: 50 \}, b: \{.*?fov: 50 \}", "a: { at: palms(120, 35, 50), az: 97, el: 8, tall: 470, fov: 40 }, b: { at: palms(120, 35, 50), az: 97, el: 8, tall: 450, fov: 40 }", l); s[n]=l
    if "name: 'apart'" in l:
        l=re.sub(r"a: \{.*?fov: 50 \}", "a: { %s }"%sys.argv[3], l); s[n]=l
    if l.startswith("const APART: Key"):
        s[n]="const APART: Key = { %s }"%sys.argv[4]
open(p,'w').write('\n'.join(s))
P
  rm -rf /tmp/k1/x$i; mkdir -p /tmp/k1/x$i
  node pipeline/change002/camera-frames.mjs --frames $FR --out /tmp/k1/x$i --tier draft 2>&1 | tail -1; echo "X$i EXIT ${PIPESTATUS[0]}"
done <<'L'
at: palms(45, 0, 45), az: -237, el: 10, tall: 430, fov: 56|at: palms(45, 0, 45), az: -239, el: 10, tall: 460, fov: 56|at: [392, 92, 30], az: -255, el: 38, tall: 560, fov: 50|at: [392, 92, 30], az: -260, el: 42, tall: 600, fov: 50|9838,9846,9858,9864,9888,9902,9985,10005,10020
at: palms(150, 0, 20), az: -214, el: 16, tall: 776, fov: 58|at: palms(150, 0, 20), az: -216, el: 17, tall: 800, fov: 58|at: [392, 92, 30], az: -240, el: 38, tall: 560, fov: 50|at: [392, 92, 30], az: -245, el: 42, tall: 600, fov: 50|9838,9846,9858,9985,10005,10020
L
cp /tmp/k1/camera.pre4.ts src/boss/finish/camera.ts
git checkout -q src/boss/finish/tube.ts
git status --short | grep -v '^??'
date -u +%H:%M:%SZ; echo CHAIN DONE
