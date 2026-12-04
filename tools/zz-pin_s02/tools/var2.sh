cd /tmp/dt
d() { rm -rf /tmp/v$1; node tools/scene-frames.mjs --scene pinball --from 418 --to 418 --step 1 --out /tmp/v$1 >/tmp/v$1.log 2>&1; }
sed -i 's|^export const draw: Draw = ({ n }, out) => {|export const draw: Draw = ({ n }, out) => {\n  if (n > 0) return|' src/scenes/pinball/s02/effects.ts; d E; cp /tmp/eff.keep src/scenes/pinball/s02/effects.ts
sed -i 's|levels: tableLevels(n), website: roomLevel(n)|levels: tableLevels(412), website: roomLevel(412)|' src/scenes/pinball/s02/table.ts; d F; cp /tmp/tab.keep src/scenes/pinball/s02/table.ts
python3 - <<'P'
from PIL import Image, ImageStat
for v in 'EF':
    im=Image.open(f'/tmp/v{v}/f003934.png').convert('L'); print(v, round(ImageStat.Stat(im).mean[0],1))
P
