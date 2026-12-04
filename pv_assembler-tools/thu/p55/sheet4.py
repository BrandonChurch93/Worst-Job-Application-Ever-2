#!/usr/bin/env python3
# sheet4.py : ORDER 652's form (sheets G and H), built as sheet3.py (E and F) for frames where the camera has left the page.
# sheet4.py OLD.png NEW.png FRAME OUT.png CAPTION|none "LEFT WORDS" "RIGHT WORDS" ROWBOX|none HEADBOX|none BANDTOP|auto "DISC LINE" ["NOTE LINE" ...]
#   ROWBOX, HEADBOX: x0,y0,x1,y1 inclusive, the place of the step row / heading ON THIS FRAME (None: no place is given; the split is then not printed).
#   DISC LINE: the line about the disc centres as measured (or why they are not), written by hand after looking. NOTE LINES: further plain lines.
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
old, new, frame, out, cap, lw, rw, rb, hb, bt, discline = sys.argv[1:12]; notes = sys.argv[12:]
box = lambda s: None if s == 'none' else tuple(int(v) for v in s.split(','))
RB, HB = box(rb), box(hb)
A = Image.open(old).convert('RGB'); B = Image.open(new).convert('RGB'); assert A.size == B.size == (960, 540)
a = np.asarray(A).astype(np.int16); b = np.asarray(B).astype(np.int16); d = np.abs(a - b).max(axis=2); m = d > 0
ys, xs = np.nonzero(m); allm = np.ones_like(m)
n = lambda mask: int((m & mask).sum()); n8 = lambda mask: int(((d >= 8) & mask).sum())
def mk(bx):
    z = np.zeros_like(m)
    if bx: z[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1] = True
    return z
row = mk(RB); head = mk(HB) & ~row; rest = ~(row | head)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16); WH = (255, 255, 255); YE = (255, 220, 0); W = 1460
top = [f'Frame {frame} of the film at the draft size. Both pictures are the drawn picture before the narrator\'s words are laid on it.',
       'Draft size means the film drawn at 960 by 540 pixels, the size of the preview video, not the size of a final film.',
       (f'The video shows the narrator\'s line "{cap}" on this frame; it is not in these pictures.' if cap != 'none' else 'The video shows no line of the narrator on this frame.')]
facts = [f'Counted by the preview helper on the two picture files at full size: {n(allm):,} pixels differ, {n8(allm):,} of them by 8 levels of 255 or more. They lie in columns {xs.min()} to {xs.max()}, rows {ys.min()} to {ys.max()}.']
if RB or HB:
    t = ''
    if RB: t += os.environ.get('ROWNAME', "In the step row's place on this frame") + f" (columns {RB[0]} to {RB[2]}, rows {RB[1]} to {RB[3]}): {n(row):,} pixels. "
    if HB: t += f"In the heading's place (columns {HB[0]} to {HB[2]}, rows {HB[1]} to {HB[3]}): {n(head):,} pixels. "
    facts.append(t + f'Anywhere else: {n(rest):,} pixel' + ('.' if n(rest) == 1 else 's.'))
facts += [discline] + notes
BAND = min(126, (325 - 20 * len(facts)) // 2); assert BAND >= 60, BAND
if bt == 'auto': y0 = max(0, min(int(ys.min()) - 4, 540 - BAND)) if ys.max() >= BAND else 0
else: y0 = int(bt)
y1 = y0 + BAND - 1; inband = int(m[y0:y1 + 1].sum())
m2 = m.reshape(270, 2, 480, 2).any(axis=(1, 3)); D = Image.fromarray((m2 * 255).astype(np.uint8)).convert('RGB'); dd = ImageDraw.Draw(D)
for bx in (RB, HB):
    if bx: dd.rectangle([bx[0] // 2 - 1, bx[1] // 2 - 1, bx[2] // 2 + 1, bx[3] // 2 + 1], outline=YE)
H = 6 + 22 * len(top) + 4 + 44 + 270 + 6 + 20 * len(facts) + 6 + (22 + BAND) + 10 + (22 + BAND) + 6
S = Image.new('RGB', (W, H), (24, 24, 24)); g = ImageDraw.Draw(S); y = 6
for t in top: assert fb.getlength(t) <= W - 20, (fb.getlength(t), t); g.text((10, y), t, font=fb, fill=WH); y += 22
y += 4
third = os.environ['THIRD'] if 'THIRD' in os.environ else 'Yellow frames: the place of the step row and of the heading.' if (RB and HB) else ('Yellow frame: the place of the step row on this frame.' if RB else ('Yellow frame: the place of the heading on this frame.' if HB else 'White marks every pixel that is not the same in both.'))
for i, (im, l1, l2) in enumerate([(A.resize((480, 270), Image.LANCZOS), "Thursday's picture, at half size", lw), (B.resize((480, 270), Image.LANCZOS), 'The same frame drawn again, at half size', rw), (D, 'The pixels that differ, in white, at half size', third)]):
    x = 10 + i * 485; f2 = next(ft for ft in (f, ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14), ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)) if ft.getlength(l2) <= 480)
    g.text((x, y), l1, font=f, fill=WH); g.text((x, y + 20), l2, font=f2, fill=YE); S.paste(im, (x, y + 44))
y += 44 + 270 + 6
for t in facts: assert f.getlength(t) <= W - 20, (f.getlength(t), t); g.text((10, y), t, font=f, fill=WH); y += 20
y += 6
part = f' {inband:,} of the {n(allm):,} differing pixels lie in these rows.'
for k, (im, lab) in enumerate([(A, f"Thursday's picture, rows {y0} to {y1} at full size." + part), (B, f'The same frame drawn again, rows {y0} to {y1} at full size.')]):
    assert f.getlength(lab) <= 960, lab; g.text((10, y), lab, font=f, fill=WH); S.paste(im.crop((0, y0, 960, y1 + 1)), (10, y + 22)); y += 22 + BAND + (10 if k == 0 else 0)
assert S.size[0] * S.size[1] < 1150000, S.size
S.save(out); print(out, S.size, S.size[0] * S.size[1], 'px of sheet; band rows', y0, y1)
for t in top + facts: print(t)
print('by 8 or more: row place', n8(row), 'heading place', n8(head), 'elsewhere', n8(rest), '| px in band', inband)
