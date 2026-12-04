# Sheet 153: the spray as a body left of the machine, with (SW) and without (SN): the picture at one third, and the place at the draft's own size.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
frames = (11670, 11672, 11676, 11680)
band = (160, 150, 480, 330); bw, bh = 320, 180       # of the picture at 640 wide
W, H = 1280, 32 + 2 * (28 + bh) + 28 + 160
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
head = 'The spray left of the machine after the strike, at one third: with it above, without it below.'
assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
d.text((6, 3), head, font=F, fill=(255, 255, 255))
y = 32
for t, what in (('SW', 'with'), ('SN', 'without')):
    for i, f in enumerate(frames):
        d.text((i * bw + 6, y + 1), f'{f}: {what}', font=F, fill=(255, 255, 255))
        im.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').resize((640, 360), Image.LANCZOS).crop(band), (i * bw, y + 28))
    y += 28 + bh
box = (460, 350, 620, 430)
for i, (f, t, what) in enumerate(((11670, 'SW', 'with'), (11672, 'SW', 'with'), (11672, 'SN', 'without'), (11676, 'SW', 'with'))):
    d.text((i * 320 + 6, y + 1), f'{f}: {what}, the place', font=F, fill=(200, 200, 200))
    im.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').crop(box).resize((320, 160), Image.LANCZOS), (i * 320, y + 28))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/out/sheet-153-the-spray-as-a-body.png'); print(153, im.size, W * H)
L = lambda f, t, s=None: np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB') if s is None else Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').resize(s, Image.LANCZOS)).astype(int)
for f in frames:
    dd = np.abs(L(f, 'SW') - L(f, 'SN')).max(2); tw = np.abs(L(f, 'SN') - L(f, 'SM')).max(2)
    ys, xs = np.nonzero(dd > 12)
    t3 = np.abs(L(f, 'SW', (640, 360)) - L(f, 'SN', (640, 360))).max(2); y3, x3 = np.nonzero(t3 > 24)
    print(f, 'twice without', int((tw > 0).sum()), '| draft: any', int((dd > 0).sum()), 'over 12:', len(xs), 'x', (int(xs.min()), int(xs.max())) if len(xs) else None, 'y', (int(ys.min()), int(ys.max())) if len(xs) else None,
          '| his', int((dd[230:540, 0:230] > 0).sum()), 'sky', int((dd[0:60, 0:300] > 0).sum()), 'wide word box', int((dd[300:420, 560:800] > 0).sum()), 'max', int(dd[300:420, 560:800].max()), 'cap (562-737,343-400)', int((dd[343:400, 562:737] > 0).sum()), 'max', int(dd[343:400, 562:737].max()),
          '| one third over 24:', len(x3), 'x', (int(x3.min()), int(x3.max())) if len(x3) else None, 'y', (int(y3.min()), int(y3.max())) if len(x3) else None)
