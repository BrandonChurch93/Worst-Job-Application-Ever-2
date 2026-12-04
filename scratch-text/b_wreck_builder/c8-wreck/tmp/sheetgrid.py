# python3 tmp/sheetgrid.py OUT COLS TILEW 'head line 1|head line 2' 'path::label' 'path::label' ...   (a plain grid of whole frames, the label written on each tile)
import sys
from PIL import Image, ImageDraw, ImageFont
OUT, COLS, TW = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); heads = sys.argv[4].split('|'); tiles = [t.split('::') for t in sys.argv[5:]]
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
TH = round(TW * 540 / 960); top = 6 + 13 * len(heads); rows = -(-len(tiles) // COLS)
S = Image.new('RGB', (TW * COLS, top + rows * TH), (18, 18, 20)); d = ImageDraw.Draw(S)
for i, h in enumerate(heads): d.text((6, 3 + 13 * i), h, font=F(10), fill=(235, 235, 235))
for i, (p, lab) in enumerate(tiles):
    x, y = (i % COLS) * TW, top + (i // COLS) * TH
    im = Image.open(p).convert('RGB')
    if len(lab.split('@@')) > 1:
        lab, box = lab.split('@@'); x0, y0, x1, y1 = [int(v) for v in box.split(',')]; im = im.crop((x0, y0, x1, y1))
    S.paste(im.resize((TW, TH), Image.LANCZOS if im.size[0] > TW else Image.NEAREST), (x, y))
    for k, line in enumerate(lab.split('//')):
        w = int(d.textlength(line, font=F(11))) + 8; d.rectangle((x, y + 15 * k, x + w, y + 15 * k + 15), fill=(0, 0, 0)); d.text((x + 4, y + 15 * k + 1), line, font=F(11), fill=(255, 255, 0))
S.save(OUT); print(S.size, round(S.size[0] * S.size[1] / 1e6, 3), 'MP')
