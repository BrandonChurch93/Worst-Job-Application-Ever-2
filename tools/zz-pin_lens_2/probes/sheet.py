# The strip: every frame from A to B on sheets of 42 (6 across, 7 down), each picture at half the draft's size, its n under it and the name it falls on.
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out, first = sys.argv[1], sys.argv[2], int(sys.argv[3])   # first: the scene's n of the film's frame offset
names = dict(a.split('=') for a in sys.argv[4:])
files = sorted(f for f in os.listdir(src) if f.endswith('.png'))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
W, H, C, R, BAR = 480, 270, 6, 7, 28
for s in range(0, len(files), C * R):
    part = files[s:s + C * R]
    rows = (len(part) + C - 1) // C
    sheet = Image.new('RGB', (C * W, rows * (H + BAR)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(part):
        n = int(f[1:7]) - first
        im = Image.open(os.path.join(src, f)).convert('RGB').resize((W, H), Image.LANCZOS)
        x, y = (i % C) * W, (i // C) * (H + BAR)
        sheet.paste(im, (x, y))
        d.text((x + 6, y + H + 2), f"n {n}  {names.get(str(n), '')}", fill=(255, 220, 120) if str(n) in names else (230, 230, 230), font=font)
    n0, n1 = int(part[0][1:7]) - first, int(part[-1][1:7]) - first
    name = os.path.join(out, f"low-view-strip-{n0}-{n1}.jpg")
    sheet.save(name, quality=82)
    print(name, os.path.getsize(name))
