#!/usr/bin/env python3
# sheet5.py OLD.png NEW.png FRAME OUT.png CAPTION|none "LEFT WORDS" "RIGHT WORDS" ["NOTE LINE" ...]   ORDER 656's form (sheets I and J): made as G and H; if px differ, the place at real size with its columns and rows.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
old, new, frame, out, cap, lw, rw = sys.argv[1:8]; notes = sys.argv[8:]
A = Image.open(old).convert('RGB'); B = Image.open(new).convert('RGB'); assert A.size == B.size == (960, 540)
a = np.asarray(A).astype(np.int16); b = np.asarray(B).astype(np.int16); d = np.abs(a - b).max(axis=2); m = d > 0; N = int(m.sum()); N8 = int((d >= 8).sum())
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16); WH = (255, 255, 255); YE = (255, 220, 0); W = 1460
top = [f'Frame {frame} of the film at the draft size. Both pictures are the drawn picture before the narrator\'s words are laid on it.',
       'Draft size means the film drawn at 960 by 540 pixels, the size of the preview video, not the size of a final film.',
       (f'The video shows the narrator\'s line "{cap}" on this frame; it is not in these pictures.' if cap != 'none' else 'The video shows no line of the narrator on this frame.')]
if N == 0:
    facts = ['Measured by the preview helper for all 518,400 pixels of the picture: 0 pixels differ, 0 by 8 levels of 255 or more. The right-hand panel is black all over for that reason.']
    band = None
else:
    ys, xs = np.nonzero(m); x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    facts = [f'Counted by the preview helper on the two picture files at full size: {N:,} pixels differ, {N8:,} of them by 8 levels of 255 or more. The largest difference is {int(d.max())} levels.',
             f'They lie in columns {x0} to {x1}, rows {y0} to {y1}. The yellow frame in the right-hand panel is the box around them.']
facts += notes
if N:
    BH = (787 - (6 + 22 * 3 + 4 + 44 + 270 + 6 + 20 * len(facts) + 6 + 22 * 2 + 10 + 6)) // 2; BH = min(BH, 160)
    cy = (y0 + y1) // 2; by0 = max(0, min(540 - BH, y0 - 4 if (y1 - y0 + 8) <= BH else cy - BH // 2)); by1 = by0 + BH - 1
    cx = (x0 + x1) // 2; bx0 = 0  # the band is the full width of the picture, 960 columns
    inband = int(m[by0:by1 + 1].sum())
m2 = m.reshape(270, 2, 480, 2).any(axis=(1, 3)); D = Image.fromarray((m2 * 255).astype(np.uint8)).convert('RGB')
if N: ImageDraw.Draw(D).rectangle([x0 // 2 - 1, y0 // 2 - 1, x1 // 2 + 1, y1 // 2 + 1], outline=YE)
H = 6 + 22 * len(top) + 4 + 44 + 270 + 6 + 20 * len(facts) + 6 + ((22 + BH) * 2 + 10 if N else 0) + 6
S = Image.new('RGB', (W, H), (24, 24, 24)); g = ImageDraw.Draw(S); y = 6
for t in top: assert fb.getlength(t) <= W - 20, (fb.getlength(t), t); g.text((10, y), t, font=fb, fill=WH); y += 22
y += 4
for i, (im, l1, l2) in enumerate([(A.resize((480, 270), Image.LANCZOS), "Thursday's picture, at half size", lw), (B.resize((480, 270), Image.LANCZOS), 'The same frame drawn again, at half size', rw), (D, 'The pixels that differ, in white, at half size', 'No white: no pixel differs.' if N == 0 else 'Yellow frame: the box around the pixels that differ.')]):
    x = 10 + i * 485; f2 = next(ft for ft in (f, ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14), ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)) if ft.getlength(l2) <= 480)
    g.text((x, y), l1, font=f, fill=WH); g.text((x, y + 20), l2, font=f2, fill=YE); S.paste(im, (x, y + 44))
    if i == 2: g.rectangle([x - 1, y + 43, x + 480, y + 44 + 270], outline=(90, 90, 90))
y += 44 + 270 + 6
for t in facts: assert f.getlength(t) <= W - 20, (f.getlength(t), t); g.text((10, y), t, font=f, fill=WH); y += 20
y += 6
if N:
    for k, (im, lab) in enumerate([(A, f"Thursday's picture, rows {by0} to {by1} at full size. {inband:,} of the {N:,} differing pixels lie in these rows."), (B, f'The same frame drawn again, rows {by0} to {by1} at full size.')]):
        g.text((10, y), lab, font=f, fill=WH); S.paste(im.crop((0, by0, 960, by1 + 1)), (10, y + 22)); y += 22 + BH + (10 if k == 0 else 0)
assert S.size[0] * S.size[1] < 1150000, S.size
S.save(out); print(out, S.size, 'N', N, 'N8', N8)
for t in top + facts: print(t)
