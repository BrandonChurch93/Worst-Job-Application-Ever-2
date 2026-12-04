#!/usr/bin/env python3
# sheet.py OLD.png NEW.png FRAME WHO OUT.png : three tiles at half size (Thursday's, the redraw, px that differ white on black + wiring's boxes yellow), under them the top band at real size (Thursday's above, redraw below).
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
old, new, frame, who, out = sys.argv[1:6]
BOX = [(503, 4, 907, 97, 'row zone'), (54, 92, 300, 131, 'heading zone')]
A = Image.open(old).convert('RGB'); B = Image.open(new).convert('RGB')
a = np.asarray(A).astype(np.int16); b = np.asarray(B).astype(np.int16); d = np.abs(a - b).max(axis=2); m = d > 0
keep = np.ones_like(m)
for x0, y0, x1, y1, _ in BOX: keep[y0:y1 + 1, x0:x1 + 1] = False
px, px8, outp, out8 = int(m.sum()), int((d >= 8).sum()), int((m & keep).sum()), int(((d >= 8) & keep).sum())
ys, xs = np.nonzero(m); bb = f'x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}' if px else 'none'
D = Image.fromarray((m * 255).astype(np.uint8)).convert('RGB').resize((480, 270), Image.NEAREST)  # NEAREST may drop single px; counts are of the full picture
# white-on-black at half size: any px in a 2x2 cell
m2 = m.reshape(270, 2, 480, 2).any(axis=(1, 3)); D = Image.fromarray((m2 * 255).astype(np.uint8)).convert('RGB'); dd = ImageDraw.Draw(D)
for x0, y0, x1, y1, _ in BOX: dd.rectangle([x0 // 2 - 1, y0 // 2 - 1, x1 // 2 + 1, y1 // 2 + 1], outline=(255, 220, 0))
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
W = 1460; BAND = 132; H = 54 + 22 + 270 + 50 + 22 + BAND + 22 + BAND + 10
S = Image.new('RGB', (W, H), (24, 24, 24)); g = ImageDraw.Draw(S)
g.text((10, 6), f'Played frame {frame}, the draft setting (960 by 540). Left: Thursday\'s own picture (five discs). Middle: the redraw (four discs, spaced).', font=fb, fill=(255, 255, 255))
g.text((10, 28), 'Right: the px that differ, white on black; wiring\'s two boxes (row zone, heading zone) in yellow.', font=fb, fill=(255, 255, 255))
y = 54
for i, (im, lab) in enumerate([(A.resize((480, 270), Image.LANCZOS), "THURSDAY'S, half size"), (B.resize((480, 270), Image.LANCZOS), 'THE REDRAW, half size'), (D, 'PX THAT DIFFER, half size')]):
    x = 10 + i * 485; g.text((x, y), lab, font=f, fill=(255, 255, 255)); S.paste(im, (x, y + 22))
y += 22 + 270 + 6
g.text((10, y), f'Px that differ: {px:,} ({px8:,} by 8 levels or more), all within {bb}. Outside wiring\'s two boxes: {outp:,} px ({out8:,} by 8 levels or more).', font=f, fill=(255, 255, 255))
g.text((10, y + 20), f'MEASURED by {who}, PNG against PNG, on the whole picture at real size.', font=f, fill=(255, 255, 255))
y += 46
for im, lab in [(A, "THURSDAY'S, the top band (rows 0 to 131) at real size"), (B, 'THE REDRAW, the top band (rows 0 to 131) at real size')]:
    g.text((10, y), lab, font=f, fill=(255, 255, 255)); S.paste(im.crop((0, 0, 960, BAND)), (10, y + 22)); y += 22 + BAND
S.save(out); print(out, S.size, S.size[0] * S.size[1], 'px |', frame, 'differ', px, '>=8', px8, 'bbox', bb, 'outside', outp, out8)
