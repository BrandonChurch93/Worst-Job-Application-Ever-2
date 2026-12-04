# sheetq.py: one sheet for the sheet critic: tiles at half the draft's size in a grid, then chosen frames at the draft's full size, two a row;
# labels 16 pixels high on the picture as sent. usage: sheetq.py OUT.jpg Q COLS "DIR:n:label" ... -- "DIR:n:label" ...
import sys, os
from PIL import Image, ImageDraw, ImageFont
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
F = lambda d, n: Image.open(f'/home/user/workspace/draw/{d}/f{3516 + n:06d}.png').convert('RGB')
def tag(im, text):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=font)
    d.rectangle([0, 0, w + 12, 24], fill=(0, 0, 0)); d.text((6, 3), text, fill=(255, 255, 255), font=font); return im
out, q, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); args = sys.argv[4:]
k = args.index('--') if '--' in args else len(args); small, big = args[:k], args[k + 1:]
W = 960 * 2 + 2; tw = (W - 2 * (cols - 1)) // cols; rows = []
def row(tiles, w):
    r = Image.new('RGB', (W, tiles[0].height), (40, 40, 40))
    for i, t in enumerate(tiles): r.paste(t, (i * (w + 2), 0))
    return r
ts = []
for a in small:
    d, n, lab = a.split(':', 2); im = F(d, int(n)); ts.append(tag(im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS), f'{n} {lab}'))
for i in range(0, len(ts), cols): rows.append(row(ts[i:i + cols], tw))
tb = []
for a in big:
    d, n, lab = a.split(':', 2); tb.append(tag(F(d, int(n)), f'{n} {lab}  full draft size'))
for i in range(0, len(tb), 2): rows.append(row(tb[i:i + 2], 960))
S = Image.new('RGB', (W, sum(r.height for r in rows) + 2 * (len(rows) - 1)), (40, 40, 40)); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height + 2
S.save(out, quality=q, optimize=True); print(out, os.path.getsize(out), 'bytes', S.size)
