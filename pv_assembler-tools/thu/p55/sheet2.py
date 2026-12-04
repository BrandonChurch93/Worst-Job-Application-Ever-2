#!/usr/bin/env python3
# sheet2.py OLD.png NEW.png FRAME OUT.png CAPTION|none "LEFT WORDS" "RIGHT WORDS" : like sheet.py (three pictures at half size, the top band of both at real size, 1460 wide), plainer labels.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
old, new, frame, out, cap, lw, rw = sys.argv[1:8]
BOX = [(503, 4, 907, 97), (54, 92, 300, 131)]
A = Image.open(old).convert('RGB'); B = Image.open(new).convert('RGB'); assert A.size == B.size == (960, 540)
a = np.asarray(A).astype(np.int16); b = np.asarray(B).astype(np.int16); d = np.abs(a - b).max(axis=2); m = d > 0
def cnt(mask): return int((m & mask).sum()), int(((d >= 8) & mask).sum())
def bb(mask):
    ys, xs = np.nonzero(m & mask); return f'columns {xs.min()} to {xs.max()}, rows {ys.min()} to {ys.max()}' if len(xs) else 'none'
row = np.zeros_like(m); row[4:98, 503:908] = True; head = np.zeros_like(m); head[92:132, 54:301] = True; head &= ~row; rest = ~(row | head); allm = np.ones_like(m)
m2 = m.reshape(270, 2, 480, 2).any(axis=(1, 3)); D = Image.fromarray((m2 * 255).astype(np.uint8)).convert('RGB'); dd = ImageDraw.Draw(D)
for x0, y0, x1, y1 in BOX: dd.rectangle([x0 // 2 - 1, y0 // 2 - 1, x1 // 2 + 1, y1 // 2 + 1], outline=(255, 220, 0))
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16); WH = (255, 255, 255)
W = 1460; BAND = 126
head_lines = [f'Played frame {frame}, 960 by 540. Both pictures are the drawn picture BEFORE the words of the narrator are laid on it.',
              (f'The video carries the line "{cap}" on this frame; it is not in these pictures.' if cap != 'none' else 'The video carries no line of the narrator on this frame.')]
def where(mask): n = cnt(mask)[0]; return f'{n:,} px' + (f', within {bb(mask)}' if n else '')
facts = [f'MEASURED by the assembler on the two picture files, whole picture, real size: {cnt(allm)[0]:,} px differ ({cnt(allm)[1]:,} of them by 8 levels of 255 or more); all lie within {bb(allm)}.',
         f'In the place of the step row (columns 503 to 907, rows 4 to 97): {where(row)}.',
         f'In the place of the heading (columns 54 to 300, rows 92 to 131): {where(head)}. Anywhere else in the picture: {where(rest)}.'] + (
         ['In the right-hand picture the heading shows as a white smear: both headings laid over each other, not a line to read.'] if cnt(head)[0] else ['The heading reads the same in both pictures; no px of it differ.'])
H = 8 + 22 * len(head_lines) + 6 + 44 + 270 + 8 + 21 * len(facts) + 8 + 2 * (22 + BAND) + 8
S = Image.new('RGB', (W, H), (24, 24, 24)); g = ImageDraw.Draw(S); y = 8
for t in head_lines: assert fb.getlength(t) <= W - 20, t; g.text((10, y), t, font=fb, fill=WH); y += 22
y += 6
for i, (im, l1, l2) in enumerate([(A.resize((480, 270), Image.LANCZOS), "THURSDAY'S PICTURE, half size", lw), (B.resize((480, 270), Image.LANCZOS), 'THE REDRAW, half size', rw), (D, 'THE PX THAT DIFFER, in white, half size', 'Yellow: the place of the step row and of the heading.')]):
    x = 10 + i * 485; assert f.getlength(l2) <= 480, l2; g.text((x, y), l1, font=f, fill=WH); g.text((x, y + 20), l2, font=f, fill=(255, 220, 0)); S.paste(im, (x, y + 44))
y += 44 + 270 + 8
for t in facts: assert f.getlength(t) <= W - 20, (f.getlength(t), t); g.text((10, y), t, font=f, fill=WH); y += 21
y += 8
for im, lab in [(A, "THURSDAY'S PICTURE, the top band (rows 0 to 125) at real size: " + lw), (B, 'THE REDRAW, the top band (rows 0 to 125) at real size: ' + rw)]:
    g.text((10, y), lab, font=f, fill=WH); S.paste(im.crop((0, 0, 960, BAND)), (10, y + 22)); y += 22 + BAND
S.save(out); print(out, S.size, S.size[0] * S.size[1], 'px of sheet')
for t in facts: print(t)
