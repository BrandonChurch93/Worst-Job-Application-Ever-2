import sys
from PIL import Image, ImageDraw
d, f0, n, cols, tw, out, view = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], sys.argv[7]
step = int(sys.argv[8]) if len(sys.argv) > 8 else 1
th = round(tw * 9 / 16); lab = 12; idx = list(range(0, n, step)); rows = (len(idx) + cols - 1) // cols
S = Image.new('RGB', (cols * tw, rows * (th + lab)), (0, 0, 0)); dr = ImageDraw.Draw(S)
for k, i in enumerate(idx):
    im = Image.open(f'{d}/{i:04d}.png').convert('RGB').resize((tw, th), Image.LANCZOS)
    x, y = (k % cols) * tw, (k // cols) * (th + lab)
    S.paste(im, (x, y + lab)); dr.text((x + 3, y), f'{view}  {f0 + i}  {(f0 + i - 4758) / 60:.3f} s', fill=(255, 255, 255))
S.save(out); print(S.size, S.size[0] * S.size[1] / 1e6)
