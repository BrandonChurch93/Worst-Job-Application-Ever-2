import sys, json
from PIL import Image, ImageDraw, ImageFont
spec = json.load(open(sys.argv[1])); out = sys.argv[2]
names = json.load(open('/tmp/k1/rows.json'))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
W = spec['width']; lab = 15; top = 16 * len(spec['head'])
H = top + sum(round(r['w'] * 9 / 16) + lab for r in spec['rows'])
sheet = Image.new('RGB', (W, H), (24, 24, 24)); d = ImageDraw.Draw(sheet)
for i, h in enumerate(spec['head']): d.text((3, 2 + 16 * i), h, fill=(255, 220, 150), font=font)
y = top
for r in spec['rows']:
    cw = r['w']; ch = round(cw * 9 / 16)
    for i, (src, n, extra) in enumerate(r['tiles']):
        x = i * cw
        sheet.paste(Image.open(f'/tmp/k1/{src}/f{n:06d}.png').convert('RGB').resize((cw, ch), Image.LANCZOS), (x, y + lab))
        name = next((q[0] for q in names if q[1] <= n < q[2]), 'finish')
        if extra.startswith('='): name, _, extra = extra[1:].partition('|')
        d.text((x + 3, y + 1), f'{n} {name}' + (', ' + extra if extra else ''), fill=(235, 235, 235), font=font)
    y += ch + lab
sheet.save(out); print(out, sheet.size, sheet.size[0] * sheet.size[1] / 1e6)
