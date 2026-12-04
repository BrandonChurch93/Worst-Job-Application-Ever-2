import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
T = sys.argv[1]   # the trial's tag
lines = [l for l in open('/tmp/sheet125-lines.txt').read().split('\n') if l.strip()]
tw, th, cols, lab = 416, 234, 2, 15
tiles = [('GONE + 1 (10047), trial G7', 10047, T), ('cue WALK (10070), trial G7: heat whole, in the dusk', 10070, T), ('WALK (10070), trial G6 (heat by the sky\'s day)', 10070, 'G6'), ('10150, trial G7', 10150, T), ('10238, trial G7: the first step of the walk', 10238, T), ('10310, trial G7', 10310, T), ('cue PRESS (10370), trial G7', 10370, T), ('PRESS (10370), trial G6', 10370, 'G6')]
crops = [('10170 G7, 1 to 1', 10170, T), ('10238 G7, 1 to 1', 10238, T), ('PRESS 10370 G7, 1 to 1', 10370, T)]
cb = (150, 310, 427, 495)
w = cols * tw; hl = []
for l in lines: hl += textwrap.wrap(l, width=int(w / 5.95))
hh = 22 + 13 * len(hl) + 5; rows = (len(tiles) + 1) // 2
H = hh + rows * (th + lab) + lab + (cb[3] - cb[1])
im = Image.new('RGB', (w, H), (17, 17, 17)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET 125: trial G7, the heat comes on by the blast and only falls; whole frames, then the fork 1 to 1', font=FB, fill=(255, 255, 255))
for i, l in enumerate(hl): d.text((6, 22 + 13 * i), l, font=F, fill=(200, 200, 200))
for i, (label, f, t) in enumerate(tiles):
    x = (i % cols) * tw; y = hh + (i // cols) * (th + lab)
    im.paste(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + lab)); d.text((x + 4, y + 1), label, font=F, fill=(255, 255, 255))
y = hh + rows * (th + lab); cw = cb[2] - cb[0]
for i, (label, f, t) in enumerate(crops):
    im.paste(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB').crop(cb), (i * cw, y + lab)); d.text((i * cw + 4, y + 1), label, font=F, fill=(255, 255, 255))
im.save('/tmp/sheet125-trial-G7-heat-by-the-blast.png'); mp = im.size[0] * im.size[1] / 1e6; print(im.size, round(mp, 3), 'MP', 'header lines', len(hl)); assert mp <= 1.15
