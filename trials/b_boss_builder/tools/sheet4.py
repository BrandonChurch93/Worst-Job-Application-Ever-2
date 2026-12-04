import sys
from PIL import Image, ImageDraw, ImageFont
out, header, scale, cols = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
items = [a.split('=') for a in sys.argv[5:]]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font = ImageFont.truetype(F, 23); head = ImageFont.truetype(F, 23)
import os
TW, TH = [int(v) for v in os.environ.get("TILE", "960,540").split(",")]
W, H, L, T = round(TW * scale), round(TH * scale), 32, 36
rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, T + (H + L) * rows), (18, 18, 18)); d = ImageDraw.Draw(sheet)
assert d.textlength(header, font=head) < W * cols - 16, ('header too long', d.textlength(header, font=head), W * cols)
d.text((8, 4), header, fill=(255, 220, 150), font=head)
for k, (path, label) in enumerate(items):
    im = Image.open(path).convert('RGB')
    if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
    x, y = (k % cols) * W, T + (k // cols) * (H + L)
    assert d.textlength(label, font=font) < W - 10, ('label too long', label)
    d.text((x + 6, y + 2), label, fill=(235, 235, 235), font=font)
    sheet.paste(im, (x, y + L))
sheet.save(out)
print(out, sheet.size, sheet.size[0] * sheet.size[1])
