cd /tmp/dt
d() { rm -rf /tmp/v$1; node tools/scene-frames.mjs --scene pinball --from $2 --to $2 --step 1 --out /tmp/v$1 >/tmp/v$1.log 2>&1; }
d A412 412
sed -i 's|^export const draw: Draw = ({ n }, out) => {|export const draw: Draw = ({ n }, out) => {\n  if (n > 0) return|' src/scenes/pinball/s02/effects.ts; d E412 412
sed -i 's|^  all(out, takeFrame(n))|  // all(out, takeFrame(n))|; s|levels: tableLevels(n), website: roomLevel(n)|levels: [1, 0.18, 1], website: roomLevel(n)|' src/scenes/pinball/s02/table.ts; grep -c "0.18, 1\]" src/scenes/pinball/s02/table.ts; d G 418
cp /tmp/eff.keep src/scenes/pinball/s02/effects.ts; cp /tmp/tab.keep src/scenes/pinball/s02/table.ts
python3 - <<'P'
from PIL import Image, ImageStat
for v,n in (('A412',412),('E412',412),('G',418)):
    im=Image.open(f'/tmp/v{v}/f{3516+n:06d}.png').convert('L'); print(v, round(ImageStat.Stat(im).mean[0],1))
P
echo done
