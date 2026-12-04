from PIL import Image, ImageDraw, ImageFont
import os
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
W, CW, CH, LAB, HEAD, BAND = 1470, 290, 163, 18, 50, 160
PAD = (W - 5 * CW) // 6
H = HEAD + 3 * (CH + LAB) + LAB + BAND + 2
im = Image.new('RGB', (W, H), (18, 18, 20))
d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET D2  THE DASH, trial 3: every film frame 9154 to 9167 whole  DARK ROOM  FINAL setting (24 steps a frame, shutter 180)', font=bold(15), fill=(255, 255, 255))
d.text((6, 26), 'join 3f4fe0f2 (camera 762d1e94 + fight 698f8afa + acting 2c9d104e + wreck f81fa9ff + boss d40636b2), local trial in shots.ts, not committed, not pushed. Whole frames at 290 by 163.', font=font(12), fill=(210, 210, 210))
def src(f):
    for s in ('sd135', 'sd132'):
        p = f'/tmp/k1/{s}/f00{f}.png'
        if os.path.exists(p): return p
note = {9154: 'row change', 9158: 'row flurry: the cut', 9161: 'the ride begins', 9165: 'the hit; 0 px changed', 9166: '0 px changed', 9167: '0 px changed'}
for i, f in enumerate(range(9154, 9168)):
    x, y = PAD + (i % 5) * (CW + PAD), HEAD + (i // 5) * (CH + LAB)
    d.text((x + 2, y + 1), f'{f}  {note.get(f, "")}', font=bold(12), fill=(255, 220, 120))
    im.paste(Image.open(src(f)).convert('RGB').resize((CW, CH), Image.LANCZOS), (x, y + LAB))
x, y = PAD + 4 * (CW + PAD) + 4, HEAD + 2 * (CH + LAB) + 2
for j, t in enumerate(open('/tmp/k1/d2notes.txt').read().split('\n')):
    d.text((x, y + j * 13), t, font=font(10), fill=(225, 225, 225))
y = HEAD + 3 * (CH + LAB)
cuts = [(9165, (720, 460, 1260, 620), '9165 real size: the fist and the place of the hit, x 720..1260 y 460..620'), (9162, None, '9162 real size, on him'), (9163, None, '9163 real size, on him'), (9164, None, '9164 real size, on him')]
P = {9162: (1247, 578), 9163: (1250, 572), 9164: (1231, 566)}
x = PAD
for f, box, t in cuts:
    if box is None:
        cx, cy = P[f]; box = (cx - 155, cy - 80, cx + 155, cy + 80)
    c = Image.open(src(f)).convert('RGB').crop(box)
    d.text((x + 2, y + 1), t, font=bold(12), fill=(255, 220, 120))
    im.paste(c, (x, y + LAB))
    x += c.size[0] + PAD
assert W * H <= 1150000, (W, H, W * H)
im.save('/tmp/k1/sheetD2.png'); print(W, H, W * H)
