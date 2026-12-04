cd /tmp/joinwt
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf /tmp/k1/h0 /tmp/k1/h0b /tmp/k1/h1
F=5000,9300,11040
node pipeline/change002/camera-frames.mjs --frames $F --out /tmp/k1/h0 --tier draft 2>&1 | tail -1; echo "H0 EXIT ${PIPESTATUS[0]}"
node pipeline/change002/camera-frames.mjs --frames $F --out /tmp/k1/h0b --tier draft 2>&1 | tail -1; echo "H0B EXIT ${PIPESTATUS[0]}"
python3 - <<'P'
p='src/core/renderer.ts'; s=open(p).read(); assert 'room.beam * room.env' in s; open(p,'w').write(s.replace('room.beam * room.env','room.beam'))
p='src/arena/finish.ts'; s=open(p).read()
old="""    for (const g of broken) {
      g.m.emissiveIntensity = room.beam * room.glass
      g.m.color.copy(g.colour).multiplyScalar(room.glass)
    }
"""
assert old in s; open(p,'w').write(s.replace(old,''))
P
echo "PATCH EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames $F --out /tmp/k1/h1 --tier draft 2>&1 | tail -1; echo "H1 EXIT ${PIPESTATUS[0]}"
git checkout src/core/renderer.ts src/arena/finish.ts; echo "RESTORE EXIT $?"; echo "TRACKED CHANGES $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
