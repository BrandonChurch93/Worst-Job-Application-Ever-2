# strip of a mended look-down lay beside the one sent before: usage strip3.py OLDDIR NEWDIR OUT.jpg Q OLDKEY NEWKEY "frames one to one"
import sys, os
from PIL import Image, ImageDraw, ImageFont
old, new, out, q, ok, nk = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5], sys.argv[6]
ones = [int(x) for x in sys.argv[7].split()]
F = lambda d, n: Image.open(f'{d}/f{3516 + n:06d}.png').convert('RGB')
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: font = ImageFont.load_default()
def tag(im, text):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=font)
    d.rectangle([0, 0, w + 10, 21], fill=(0, 0, 0)); d.text((5, 2), text, fill=(255, 255, 255), font=font); return im
half = lambda im: im.resize((480, 270), Image.LANCZOS)
NAME = {375: ' top wall', 388: ' landing', 392: ' click1', 393: ' click1 +1', 400: ' next blow'}
rows = []
for n in range(int(os.environ.get('SA', '380')), int(os.environ.get('SZ', '400')) + 1):
    r = Image.new('RGB', (960, 270))
    r.paste(tag(half(F(old, n)), f'{n}{NAME.get(n, "")}  {ok}'), (0, 0)); r.paste(tag(half(F(new, n)), f'{n}{NAME.get(n, "")}  {nk}'), (480, 0)); rows.append(r)
for n in ones: rows.append(tag(F(new, n), f'{n}{NAME.get(n, "")}  {nk}  one to one'))
H = sum(r.height for r in rows) + 2 * (len(rows) - 1)
S = Image.new('RGB', (960, H), (40, 40, 40)); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height + 2
S.save(out, quality=q, optimize=True)
print(out, os.path.getsize(out), 'bytes', S.size)
