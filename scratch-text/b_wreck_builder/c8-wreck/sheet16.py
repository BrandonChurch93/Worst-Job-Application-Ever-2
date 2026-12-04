from PIL import Image, ImageDraw, ImageFont
import os, sys
out = sys.argv[1] if len(sys.argv) > 1 else 's16/sheet16.png'
TW, TH, LH = 336, 189, 20
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
pairs = [
  ('now', 'new', 9850, "9850 the blast's head reaches the boss, low lens"),
  ('now', 'new', 9900, '9900 the beam burns, low lens beside the arrow'),
  ('nowtop', 'newtop', 9850, '9850 the same moment from above'),
  ('nowtop', 'newtop', 9900, '9900 the same moment from above'),
  ('nowtop', 'newtop', 9980, '9980 third break of the boss, from above'),
  ('nowtop', 'newtop', 10060, '10060 the beam dies, from above'),
  ('nowtop', 'newtop', 10200, '10200 the arrow walks to Submit, from above'),
]
rows = (len(pairs) + 1) // 2
sheet = Image.new('RGB', (TW * 4, rows * (TH + LH)), (16, 16, 18))
d = ImageDraw.Draw(sheet)
for i, (a, b, f, words) in enumerate(pairs):
    x0, y0 = (i % 2) * TW * 2, (i // 2) * (TH + LH)
    for k, (dir_, tag) in enumerate(((a, 'AS IT IS'), (b, 'WITH THE FURROW'))):
        p = f's16/{dir_}/f{f}.png'
        if os.path.exists(p): sheet.paste(Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS), (x0 + k * TW, y0 + LH))
        d.text((x0 + k * TW + 4, y0 + 3), (f'{words}' if k == 0 else f'{f} {tag}'), fill=(235, 235, 235) if k == 0 else (255, 200, 90), font=font)
    d.text((x0 + TW - 62, y0 + LH + 3), 'AS IT IS', fill=(255, 255, 255), font=font)
sheet.save(out)
print(sheet.size, sheet.size[0] * sheet.size[1] / 1e6)
