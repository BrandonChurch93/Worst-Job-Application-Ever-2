cd /home/user/workspace/wja
cp src/boss/finish/camera.ts /tmp/k1/camera.pre6.ts
sed -i 's/travel: \[0.1, 0.4, 0.815, 1.7\]/travel: [0.05, 0.4, 0.2, 1.7]/' src/boss/finish/tube.ts
python3 - <<'P'
import re
p='src/boss/finish/camera.ts'; s=open(p).read().split('\n')
for n,l in enumerate(s):
    if "name: 'behind'" in l:
        l=re.sub(r"a: \{.*?fov: 56 \}, b: \{.*?fov: 56 \}", "a: { at: palms(150, 0, 20), az: -216, el: 16, tall: 710, fov: 58 }, b: { at: palms(150, 0, 20), az: -218, el: 17, tall: 740, fov: 58 }", l).replace("sharp: [0, 0, 58]","sharp: [150, 1, 52]").replace("fade: ['pane.0', 'pane.1'] }","fade: ['pane.0', 'pane.1', 'pillar.1'] }"); s[n]=l
open(p,'w').write('\n'.join(s))
P
rm -rf /tmp/k1/y3; mkdir -p /tmp/k1/y3
node pipeline/change002/camera-frames.mjs --frames 9846,9858,9863 --out /tmp/k1/y3 --tier draft 2>&1 | tail -1; echo "Y3 EXIT ${PIPESTATUS[0]}"
cp /tmp/k1/camera.pre6.ts src/boss/finish/camera.ts
git checkout -q src/boss/finish/tube.ts
git status --short | grep -v '^??'
date -u +%H:%M:%SZ; echo CHAIN DONE
