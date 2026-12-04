from PIL import Image, ImageDraw, ImageFont
import os
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
W, CW, CH, LAB, HEAD, BAND = 1470, 290, 163, 18, 50, 160
PAD = (W - 5 * CW) // 6
H = HEAD + 3 * (CH + LAB) + LAB + BAND + 2
im = Image.new('RGB', (W, H), (18, 18, 20))
d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET D3  THE DASH, trial 4: every film frame 9154 to 9167 whole  DARK ROOM  FINAL setting (24 steps a frame, shutter 180)', font=bold(15), fill=(255, 255, 255))
d.text((6, 26), 'join 3f4fe0f2 (camera 762d1e94 + fight 698f8afa + acting 2c9d104e + wreck f81fa9ff + boss d40636b2), local trial in shots.ts, not committed, not pushed. Whole frames at 290 by 163.', font=font(12), fill=(210, 210, 210))
def src(f):
    for s in ('sd148', 'sd135', 'sd132'):
        p = f'/tmp/k1/{s}/f00{f}.png'
        if os.path.exists(p): return p
note = {9154: 'row change (trial 3 draw)', 9155: '(trial 3 draw)', 9156: '(trial 3 draw)', 9157: '(trial 3 draw)', 9158: 'row flurry: the cut', 9161: 'the ride begins', 9165: 'the hit; 0 px changed', 9166: '0 px changed', 9167: '0 px changed'}
for i, f in enumerate(range(9154, 9168)):
    x, y = PAD + (i % 5) * (CW + PAD), HEAD + (i // 5) * (CH + LAB)
    d.text((x + 2, y + 1), f'{f}  {note.get(f, "")}', font=bold(12), fill=(255, 220, 120))
    im.paste(Image.open(src(f)).convert('RGB').resize((CW, CH), Image.LANCZOS), (x, y + LAB))
x, y = PAD + 4 * (CW + PAD) + 4, HEAD + 2 * (CH + LAB) + 2
for j, t in enumerate(open('/tmp/k1/d3notes.txt').read().split('\n')):
    d.text((x, y + j * 13), t, font=font(10), fill=(225, 225, 225))
y = HEAD + 3 * (CH + LAB)
cuts = [(9165, 'sd135', (740, 460, 1040, 620), '9165 real size: fist and hit'), (9162, 'sd148', None, '9162 trial 4, real size'), (9163, 'sd148', None, '9163 trial 4, real size'), (9163, 'sd132', None, '9163 trial 2, real size'), (9164, 'sd148', None, '9164 trial 4, real size')]
P = {(9162, 'sd148'): (1375, 632), (9163, 'sd148'): (1318, 608), (9163, 'sd132'): (1250, 572), (9164, 'sd148'): (1261, 585)}
x = PAD
for f, sdir, box, t in cuts:
    if box is None:
        cx, cy = P[(f, sdir)]; box = (cx - 140, cy - 80, cx + 140, cy + 80)
    c = Image.open(f'/tmp/k1/{sdir}/f00{f}.png').convert('RGB').crop(box)
    d.text((x + 2, y + 1), t, font=bold(12), fill=(255, 220, 120))
    im.paste(c, (x, y + LAB))
    x += c.size[0] + PAD
assert W * H <= 1150000, (W, H, W * H)
im.save('/tmp/k1/sheetD3.png'); print(W, H, W * H)
