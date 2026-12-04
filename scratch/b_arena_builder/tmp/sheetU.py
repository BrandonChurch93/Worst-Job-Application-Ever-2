# usage: sheetU.py onset|fall TAG : sheet 126 (the onset) or sheet 127 (the fall and the press) of trial G7 with the hold for the whole walk (U).
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
kind, T = sys.argv[1], sys.argv[2]
lines = [l for l in open('/tmp/sheetU-%s-lines.txt' % kind).read().split('\n') if l.strip()]
lab = 15
if kind == 'onset':
    tw, th, cols = 320, 180, 4
    tiles = [('%d%s' % (f, ' = GONE' if f == 10046 else ' = WALK' if f == 10070 else ''), f, T) for f in list(range(10046, 10071, 2)) + [10080, 10090, 10100]]
    crops = []; cb = None
    head = 'SHEET 126b: trial G7 with the hold (U), mended, THE ONSET: every second frame own 10046 to 10070, then 10080, 10090, 10100'
    out = '/tmp/sheet126b-trial-G7-hold-onset.png'
elif kind == 'beside':
    tw, th, cols = 320, 180, 4
    tiles = []
    for f in (10070, 10100, 10150, 10170): tiles += [('%d HEAT OFF: the join e504b67d' % f, f, 'K54'), ('%d trial G7 with the hold' % f, f, T)]
    tiles += [('%d trial G7 with the hold' % f, f, T) for f in (10110, 10120, 10130, 10140, 10160)]
    crops = []; cb = None
    head = 'SHEET 128: THE FADE, heat off (the join) beside trial G7 with the hold on own 10070, 10100, 10150, 10170, then the frames between'
    out = '/tmp/sheet128-trial-G7-hold-heat-off-beside.png'
else:
    tw, th, cols = 480, 270, 2
    tiles = [('10150', 10150, T), ('10170', 10170, T), ('10238: the first step of the walk', 10238, T), ('cue PRESS (10370)', 10370, T)]
    crops = [('WALK 10070, the fork by the arrow, real size (draft px)', 10070, T, (10, 290, 330, 490)), ('10150, the fork, real size', 10150, T, (140, 290, 460, 490)), ('PRESS 10370, the fork, real size', 10370, T, (140, 290, 460, 490))]; cb = (0, 0, 320, 200)
    head = 'SHEET 127: trial G7 with the hold (U), mended, THE FALL AND THE PRESS: whole frames, then the fork at real size'
    out = '/tmp/sheet127-trial-G7-hold-fall-press.png'
w = cols * tw; hl = []
for l in lines: hl += textwrap.wrap(l, width=int(w / 5.95))
hh = 22 + 13 * len(hl) + 5; rows = (len(tiles) + cols - 1) // cols
H = hh + rows * (th + lab) + ((lab + cb[3] - cb[1]) if crops else 0)
im = Image.new('RGB', (w, H), (17, 17, 17)); d = ImageDraw.Draw(im)
d.text((6, 4), head, font=FB, fill=(255, 255, 255))
for i, l in enumerate(hl): d.text((6, 22 + 13 * i), l, font=F, fill=(200, 200, 200))
for i, (label, f, t) in enumerate(tiles):
    x = (i % cols) * tw; y = hh + (i // cols) * (th + lab)
    im.paste(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + lab)); d.text((x + 4, y + 1), label, font=F, fill=(255, 255, 255))
if crops:
    y = hh + rows * (th + lab); cw = cb[2] - cb[0]
    for i, (label, f, t, b) in enumerate(crops):
        im.paste(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB').crop(b), (i * cw, y + lab)); d.text((i * cw + 4, y + 1), label, font=F, fill=(255, 255, 255))
im.save(out); mp = im.size[0] * im.size[1] / 1e6; print(out, im.size, round(mp, 3), 'MP', 'header lines', len(hl)); assert mp <= 1.15
