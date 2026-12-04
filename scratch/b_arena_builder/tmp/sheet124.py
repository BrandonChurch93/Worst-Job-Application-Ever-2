import textwrap
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
lines = [l for l in open('/tmp/sheet124-lines.txt').read().split('\n') if l.strip()]
tw, th, cols, lab = 480, 270, 2, 16
tiles = [('cue GONE (10046), trial G6: the last frame before the day seams', 10046, 'G6'), ('GONE + 1 (10047), trial G6: the first frame with them', 10047, 'G6'), ('cue WALK (10070), trial G6: the first step', 10070, 'G6'), ('WALK (10070), the join with try 54', 10070, 'K54'), ('10150, trial G6', 10150, 'G6'), ('cue PRESS (10370), trial G6', 10370, 'G6')]
w = cols * tw; hl = []
for l in lines: hl += textwrap.wrap(l, width=int(w / 6.4))
hh = 22 + 15 * len(hl) + 6; rows = 3
im = Image.new('RGB', (w, hh + rows * (th + lab)), (17, 17, 17)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET 124: where the day seams come on, and the walk from its first step, whole, half size', font=FB, fill=(255, 255, 255))
for i, l in enumerate(hl): d.text((6, 22 + 15 * i), l, font=F, fill=(200, 200, 200))
for i, (label, f, t) in enumerate(tiles):
    x = (i % cols) * tw; y = hh + (i // cols) * (th + lab)
    im.paste(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + lab)); d.text((x + 4, y + 1), label, font=F, fill=(255, 255, 255))
im.save('/tmp/sheet124-trial-G6-onset-and-first-step.png'); mp = im.size[0] * im.size[1] / 1e6; print(im.size, round(mp, 3), 'MP'); assert mp <= 1.15
