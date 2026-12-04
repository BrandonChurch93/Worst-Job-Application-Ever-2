# sheets for the sheet critic, pass 11 (labels 16 pixels on the picture as sent):
# usage: sheet11.py grid OUT.jpg Q COLS TILEW "DIR:n:label" ...      |  sheet11.py pair OUT.jpg Q TILEW DIRA KEYA DIRB KEYB "frames" "one to one frames"
import sys, os
from PIL import Image, ImageDraw, ImageFont
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
F = lambda d, n: Image.open(f'/home/user/workspace/draw/{d}/f{3516 + n:06d}.png').convert('RGB')
def tag(im, text):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=font)
    d.rectangle([0, 0, w + 12, 24], fill=(0, 0, 0)); d.text((6, 3), text, fill=(255, 255, 255), font=font); return im
def fit(im, w): return im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
mode, out, q = sys.argv[1], sys.argv[2], int(sys.argv[3])
if mode == 'grid':
    cols, tw = int(sys.argv[4]), int(sys.argv[5]); tiles = []
    for a in sys.argv[6:]:
        d, n, lab = a.split(':', 2); tiles.append(tag(fit(F(d, int(n)), tw), f'{n} {lab}'))
    th = tiles[0].height; rows = (len(tiles) + cols - 1) // cols
    S = Image.new('RGB', (cols * tw + 2 * (cols - 1), rows * th + 2 * (rows - 1)), (40, 40, 40))
    for i, t in enumerate(tiles): S.paste(t, ((i % cols) * (tw + 2), (i // cols) * (th + 2)))
else:
    tw, da, ka, db, kb = int(sys.argv[4]), sys.argv[5], sys.argv[6], sys.argv[7], sys.argv[8]
    fr = [int(x) for x in sys.argv[9].split()]; ones = [int(x) for x in sys.argv[10].split()] if len(sys.argv) > 10 else []
    NAME = {420: ' top wall', 430: ' sign', 432: ' sign +2', 436: ' steel ball out'}
    rows = []
    for n in fr:
        a, b = tag(fit(F(da, n), tw), f'{n}{NAME.get(n, "")}  {ka}'), tag(fit(F(db, n), tw), f'{n}{NAME.get(n, "")}  {kb}')
        r = Image.new('RGB', (2 * tw + 2, a.height), (40, 40, 40)); r.paste(a, (0, 0)); r.paste(b, (tw + 2, 0)); rows.append(r)
    for n in ones:
        for d, k in ((da, ka), (db, kb)): rows.append(tag(fit(F(d, n), 2 * tw + 2), f'{n}{NAME.get(n, "")}  {k}  full draft size'))
    S = Image.new('RGB', (2 * tw + 2, sum(r.height for r in rows) + 2 * (len(rows) - 1)), (40, 40, 40)); y = 0
    for r in rows: S.paste(r, (0, y)); y += r.height + 2
S.save(out, quality=q, optimize=True)
print(out, os.path.getsize(out), 'bytes', S.size)
