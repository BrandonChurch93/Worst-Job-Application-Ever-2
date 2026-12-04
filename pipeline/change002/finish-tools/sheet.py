# sheet.py OUT COLS W H file:label ...   (labels of 16 px on every cell; optional crop via file:label:x0,y0,x1,y1)
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
cells = sys.argv[5:]
rows = (len(cells) + cols - 1) // cols
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception: font = ImageFont.load_default()
sh = Image.new('RGB', (W * cols, H * rows))
d = ImageDraw.Draw(sh)
for i, c in enumerate(cells):
    p = c.split(':')
    im = Image.open(p[0]).convert('RGB')
    if len(p) > 2: im = im.crop(tuple(int(v) for v in p[2].split(',')))
    x, y = (i % cols) * W, (i // cols) * H
    sh.paste(im.resize((W, H), Image.LANCZOS), (x, y))
    tw = d.textlength(p[1], font=font)
    d.rectangle((x, y, x + tw + 8, y + 22), fill=(0, 0, 0))
    d.text((x + 4, y + 2), p[1], fill=(255, 255, 255), font=font)
sh.save(out)
print(out, sh.size, round(sh.size[0] * sh.size[1] / 1e6, 3))
