import sys
from PIL import Image, ImageDraw, ImageFont
src, out, title, scale, cols = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), int(sys.argv[5])
frames = [int(a) for a in sys.argv[6:]]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font = ImageFont.truetype(F, 14 if scale < 0.6 else 18); head = ImageFont.truetype(F, 15)
W, H, L, T = round(960 * scale), round(540 * scale), 22 if scale < 0.6 else 26, 44
rows = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, T + (H + L) * rows), (18, 18, 18)); d = ImageDraw.Draw(sheet)
for n, line in enumerate(title.split('|')): d.text((8, 4 + n * 19), line.strip(), fill=(255, 220, 150), font=head)
for k, p in enumerate(frames):
    im = Image.open(f'{src}/f-{p:05d}.png').convert('RGB')
    if scale != 1: im = im.resize((W, H), Image.LANCZOS)
    x, y = (k % cols) * W, T + (k // cols) * (H + L)
    sheet.paste(im, (x, y))
    d.text((x + 6, y + H + 2), f'played {p}, own {p + 391}', fill=(235, 235, 235), font=font)
sheet.save(out)
print(out, sheet.size, sheet.size[0] * sheet.size[1])
