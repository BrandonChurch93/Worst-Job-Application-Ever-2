import sys
from PIL import Image, ImageDraw, ImageFont
d, out, a, b, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
ns = list(range(a, b + 1)) if len(sys.argv) < 7 else [int(x) for x in sys.argv[6].split(',')]
W, H, L = 640, 360, 30
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
rows = (len(ns) + cols - 1) // cols
S = Image.new('RGB', (cols * W, rows * (H + L)), (16, 16, 16))
dr = ImageDraw.Draw(S)
for i, n in enumerate(ns):
    x, y = (i % cols) * W, (i // cols) * (H + L)
    S.paste(Image.open(f'{d}/f{n+3516:06d}.png').convert('RGB').resize((W, H), Image.LANCZOS), (x, y + L))
    dr.text((x + 8, y + 2), f'piece 5   n {n}', font=f, fill=(255, 255, 255))
S.save(out)
print(S.size)
