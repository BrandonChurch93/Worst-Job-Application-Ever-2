cd /tmp/dt
d() { rm -rf /tmp/v$1; node tools/scene-frames.mjs --scene pinball --from 418 --to 418 --step 1 --out /tmp/v$1 >/tmp/v$1.log 2>&1; }
d A
sed -i 's|    fx.bolt(out, { n, id: i, from: h.id|    if (false) fx.bolt(out, { n, id: i, from: h.id|' src/scenes/pinball/s02/effects.ts; d B; cp /tmp/eff.keep src/scenes/pinball/s02/effects.ts
sed -i 's|t < CUPS.flash ? 1 : 0, cupLid|0, cupLid|' src/scenes/pinball/s02/table.ts; d C; cp /tmp/tab.keep src/scenes/pinball/s02/table.ts
sed -i 's|^  all(out, takeFrame(n))|  // all(out, takeFrame(n))|' src/scenes/pinball/s02/table.ts; d D; cp /tmp/tab.keep src/scenes/pinball/s02/table.ts
python3 - <<'P'
from PIL import Image, ImageStat
for v in 'ABCD':
    im=Image.open(f'/tmp/v{v}/f003934.png').convert('L'); print(v, round(ImageStat.Stat(im).mean[0],1))
P
