import sys
from PIL import Image, ImageDraw, ImageFont
src, out, title, x0, y0, x1, y1 = sys.argv[1], sys.argv[2], sys.argv[3], *[int(v) for v in sys.argv[4:8]]
frames = [int(a) for a in sys.argv[8:]]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font = ImageFont.truetype(F, 16); head = ImageFont.truetype(F, 15)
W, H, L, T = x1 - x0, y1 - y0, 24, 44
sheet = Image.new('RGB', (W * len(frames), T + H + L), (18, 18, 18)); d = ImageDraw.Draw(sheet)
for n, line in enumerate(title.split('|')): d.text((8, 4 + n * 19), line.strip(), fill=(255, 220, 150), font=head)
for k, p in enumerate(frames):
    sheet.paste(Image.open(f'{src}/f-{p:05d}.png').convert('RGB').crop((x0, y0, x1, y1)), (k * W, T))
    d.text((k * W + 6, T + H + 2), f'played {p}, own {p + 391}', fill=(235, 235, 235), font=font)
sheet.save(out); print(out[-22:], sheet.size, sheet.size[0] * sheet.size[1])
