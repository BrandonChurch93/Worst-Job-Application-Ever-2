# python3 tmp/sheet77.py OUT DRAWDIR 'head|head|...' : 10310 whole at 960 and its right half at real size; 10250 right three quarters at real size in two tiles.
import sys
from PIL import Image, ImageDraw, ImageFont
OUT, D = sys.argv[1], sys.argv[2]; heads = sys.argv[3].split('|')
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
top = 6 + 14 * len(heads)
W, H1, H2 = 1440, 540, 195
S = Image.new('RGB', (W, top + H1 + H2), (18, 18, 20)); d = ImageDraw.Draw(S)
for i, h in enumerate(heads): d.text((6, 3 + 14 * i), h, font=F(11), fill=(235, 235, 235))
def lab(x, y, lines):
    for k, line in enumerate(lines):
        w = int(d.textlength(line, font=F(11))) + 8; d.rectangle((x, y + 15 * k, x + w, y + 15 * k + 15), fill=(0, 0, 0)); d.text((x + 4, y + 15 * k + 1), line, font=F(11), fill=(255, 255, 0))
a = Image.open(f's47/{D}/f10310.png').convert('RGB'); b = Image.open(f's47/{D}/f10250.png').convert('RGB')
S.paste(a, (0, top)); lab(0, top, ['film frame 10310, whole, 960 by 540, draft setting, from above', 'the walk, 240 frames after the blast is gone'])
S.paste(a.crop((480, 0, 960, 540)), (960, top)); lab(960, top, ['film frame 10310, right half at real size (film px 480 to 960)', 'draft setting'])
S.paste(b.crop((240, 150, 960, 345)), (0, top + H1)); lab(0, top + H1, ['film frame 10250, real size, film px x 240 to 960, y 150 to 345: the smoke and the upper beds, draft setting'])
S.paste(b.crop((240, 345, 960, 540)), (720, top + H1)); lab(720, top + H1, ['film frame 10250, real size, film px x 240 to 960, y 345 to 540: the button and the lower bed, draft setting'])
d.line((720, top + H1, 720, top + H1 + H2), fill=(18, 18, 20), width=2); d.line((960, top, 960, top + H1), fill=(18, 18, 20), width=2)
S.save(OUT); print(S.size, round(S.size[0] * S.size[1] / 1e6, 3), 'MP')
