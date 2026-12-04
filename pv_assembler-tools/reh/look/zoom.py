# zoom.py TAG : where the fresh session and the run on differ most at 12712 (8 levels or more), show the JOINED file's pictures 12708, 12710 | 12712, 12714 at 4x (nearest), three places
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
tag = sys.argv[1]; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
a = np.asarray(Image.open('/tmp/reh/seam12712/fresh-f-12712.png').convert('RGB')).astype(int); b = np.asarray(Image.open('/tmp/reh/seam12712/on-f-12712.png').convert('RGB')).astype(int)
d = (np.abs(a - b).max(axis=2) >= 8).astype(int); print('px at 8 levels or more at 12712:', d.sum(), 'picture size', d.shape)
W, H = 72, 48; places = []; dd = d.copy()
for _ in range(3):
    best = (-1, 0, 0)
    for y in range(0, dd.shape[0] - H, 8):
        for x in range(0, dd.shape[1] - W, 8):
            s = dd[y:y + H, x:x + W].sum()
            if s > best[0]: best = (s, x, y)
    s, x, y = best; places.append((x, y, s)); dd[y:y + H, x:x + W] = 0
print('places (x, y, px inside):', places)
sx = a.shape[1] / 960
fr = [(12708, 1), (12710, 2), (12712, 3), (12714, 4)]
sheet = Image.new('RGB', (4 * (W * 4 + 8), 3 * (H * 4 + 22)), (0, 0, 0)); dr = ImageDraw.Draw(sheet)
for r, (x, y, s) in enumerate(places):
    for c, (n, i) in enumerate(fr):
        im = Image.open(f'{tag}-12712-{i}.png').convert('RGB'); k = im.size[0] / a.shape[1]
        cr = im.crop((int(x * k), int(y * k), int(x * k) + W, int(y * k) + H)).resize((W * 4, H * 4), Image.NEAREST)
        sheet.paste(cr, (c * (W * 4 + 8), r * (H * 4 + 22) + 20)); dr.text((c * (W * 4 + 8) + 4, r * (H * 4 + 22) + 3), f'joined file, played {n}' + (' (first of the new range)' if n == 12712 else ''), font=f, fill=(255, 255, 255))
sheet.save(f'{tag}-zoom-12712.png'); print(f'{tag}-zoom-12712.png', sheet.size)
