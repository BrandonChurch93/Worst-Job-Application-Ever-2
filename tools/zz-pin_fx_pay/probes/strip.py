import sys
from PIL import Image, ImageDraw, ImageFont
# strip.py out.jpg cols tilew tileh dir n1,n2,... [crop x0,y0,x1,y1 in draft pixels]
out, cols, tw, th, src = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
ns = [int(x) for x in sys.argv[6].split(',')]
crop = tuple(int(x) for x in sys.argv[7].split(',')) if len(sys.argv) > 7 else None
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
rows = (len(ns) + cols - 1) // cols
s = Image.new('RGB', (cols * tw, rows * th))
for i, n in enumerate(ns):
    a = Image.open('%s/f%06d.png' % (src, 3516 + n)).convert('RGB')
    if crop: a = a.crop(crop)
    if a.size != (tw, th): a = a.resize((tw, th), Image.LANCZOS)
    d = ImageDraw.Draw(a); t = 'piece 5  %d' % n
    w = d.textlength(t, font=font); d.rectangle((0, 0, w + 10, 20), fill=(0, 0, 0)); d.text((5, 2), t, fill=(255, 255, 255), font=font)
    s.paste(a, ((i % cols) * tw, (i // cols) * th))
s.save(out, quality=84)
import os; print(out, s.size, os.path.getsize(out))
