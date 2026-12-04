# strip for the look-down lay beside B2 as sent: usage strip2.py NEWDIR OFFDIR OUT.jpg Q KEY
import sys, os
from PIL import Image, ImageDraw, ImageFont
new, off, out, q, key = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5]
old = '/home/user/workspace/draw/far_B2'
F = lambda d, n: Image.open(f'{d}/f{3516 + n:06d}.png').convert('RGB')
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: font = ImageFont.load_default()
def tag(im, text):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=font)
    d.rectangle([0, 0, w + 10, 21], fill=(0, 0, 0)); d.text((5, 2), text, fill=(255, 255, 255), font=font); return im
half = lambda im: im.resize((480, 270), Image.LANCZOS)
rows = []
NAME = {430: ' slingshot', 431: ' slingshot +1', 439: ' top wall', 440: ' top wall +1'}
for n in [430, 431] + list(range(436, 447)):
    r = Image.new('RGB', (960, 270))
    r.paste(tag(half(F(old, n)), f'{n}{NAME.get(n, "")}  B2 as sent 11:16'), (0, 0)); r.paste(tag(half(F(new, n)), f'{n}{NAME.get(n, "")}  {key} (looks down)'), (480, 0)); rows.append(r)
rows.append(tag(F(new, 439), f'439 top wall  {key}  one to one, as laid'))
r = Image.new('RGB', (960, 270))
r.paste(tag(half(F(off, 439)), f'439  {key}  wall flash and sparks OFF'), (0, 0)); r.paste(tag(half(F(off, 440)), f'440  {key}  wall flash and sparks OFF'), (480, 0)); rows.append(r)
# him one to one, as laid and with the two off: where he stands is read from a file of his places written by the reckoning
import json
pl = json.load(open('/tmp/d1_places.json'))
r = Image.new('RGB', (960, 240))
for i, (d, n, t) in enumerate([(new, 439, '439 as laid'), (off, 439, '439 two off'), (new, 440, '440 as laid'), (off, 440, '440 two off')]):
    x, y = pl[str(n)]; cx, cy = int(x * 960), int(y * 540)
    x0 = max(0, min(960 - 240, cx - 120)); y0 = max(0, min(540 - 240, cy - 120))
    r.paste(tag(F(d, n).crop((x0, y0, x0 + 240, y0 + 240)), t), (i * 240, 0))
rows.append(r)
H = sum(r.height for r in rows) + 2 * (len(rows) - 1)
S = Image.new('RGB', (960, H), (40, 40, 40)); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height + 2
S.save(out, quality=q, optimize=True)
print(out, os.path.getsize(out), 'bytes', S.size)
