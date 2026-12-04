cd /home/user/workspace/wja
i=0
while read -r A B; do
  i=$((i+1))
  python3 - "$A" "$B" <<'P'
import sys,re
p='src/boss/finish/camera.ts'; s=open(p).read().split('\n')
for n,l in enumerate(s):
    if "name: 'room'" in l:
        l=re.sub(r"a: \{.*?fov: 50 \}, b: \{.*?fov: 50 \}", "a: { %s }, b: { %s }"%(sys.argv[1].replace('_',' '),sys.argv[2].replace('_',' ')), l); s[n]=l; print(l[:260])
open(p,'w').write('\n'.join(s))
P
  rm -rf /tmp/k1/r$i; mkdir -p /tmp/k1/r$i
  node pipeline/change002/camera-frames.mjs --frames 9864,9888,9925 --out /tmp/k1/r$i --tier draft 2>&1 | tail -1; echo "R$i EXIT ${PIPESTATUS[0]}"
  git checkout -q src/boss/finish/camera.ts
done <<'L'
at:_palms(120,_35,_0),_az:_97,_el:_14,_tall:_400,_fov:_50 at:_palms(120,_35,_0),_az:_97,_el:_14,_tall:_380,_fov:_50
at:_palms(120,_35,_0),_az:_97,_el:_8,_tall:_400,_fov:_34 at:_palms(120,_35,_0),_az:_97,_el:_8,_tall:_380,_fov:_34
at:_palms(120,_35,_0),_az:_112,_el:_10,_tall:_420,_fov:_40 at:_palms(120,_35,_0),_az:_112,_el:_10,_tall:_400,_fov:_40
L
git status --short | grep -v '^??'
date -u +%H:%M:%SZ; echo CHAIN DONE
