cd /home/user/workspace/wja
cp src/boss/finish/camera.ts /tmp/k1/camera.pre5.ts
rm -rf /tmp/k1/y0; mkdir -p /tmp/k1/y0
node pipeline/change002/camera-frames.mjs --frames 9838,9864,9888,9902,9929,9979,9985,10005,10020,10050 --out /tmp/k1/y0 --tier draft 2>&1 | tail -1; echo "Y0 EXIT ${PIPESTATUS[0]}"
sed -i 's/travel: \[0.1, 0.4, 0.815, 1.7\]/travel: [0.05, 0.4, 0.2, 1.7]/' src/boss/finish/tube.ts
i=0
while IFS='|' read -r BA BB FD FR; do
  i=$((i+1))
  cp /tmp/k1/camera.pre5.ts src/boss/finish/camera.ts
  python3 - "$BA" "$BB" "$FD" <<'P'
import sys,re
p='src/boss/finish/camera.ts'; s=open(p).read().split('\n')
for n,l in enumerate(s):
    if "name: 'behind'" in l:
        l=re.sub(r"a: \{.*?fov: 56 \}, b: \{.*?fov: 56 \}", "a: { %s }, b: { %s }"%(sys.argv[1],sys.argv[2]), l).replace("sharp: [0, 0, 58]","sharp: [150, 1, 52]").replace("fade: ['pane.0', 'pane.1'] }","fade: [%s] }"%sys.argv[3]); s[n]=l
open(p,'w').write('\n'.join(s))
P
  rm -rf /tmp/k1/y$i; mkdir -p /tmp/k1/y$i
  node pipeline/change002/camera-frames.mjs --frames $FR --out /tmp/k1/y$i --tier draft 2>&1 | tail -1; echo "Y$i EXIT ${PIPESTATUS[0]}"
done <<'L'
at: palms(150, 0, 20), az: -216, el: 16, tall: 710, fov: 58|at: palms(150, 0, 20), az: -218, el: 17, tall: 740, fov: 58|'pane.0', 'pane.1', 'pillar.0'|9838,9846,9858,9864,9888
at: palms(45, 0, 55), az: -237, el: 10, tall: 450, fov: 56|at: palms(45, 0, 55), az: -239, el: 10, tall: 480, fov: 56|'pane.0', 'pane.1'|9838,9846,9858
L
cp /tmp/k1/camera.pre5.ts src/boss/finish/camera.ts
git checkout -q src/boss/finish/tube.ts
git status --short | grep -v '^??'
date -u +%H:%M:%SZ; echo CHAIN DONE
