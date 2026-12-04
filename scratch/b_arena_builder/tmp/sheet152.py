# Sheet 152: the lowered ground under the machine after the strike, with (ZW) left and without (ZN) right: real size crops, then the picture at one third.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
box = (960, 786, 1600, 962); cw, ch = 640, 176          # real size, 1920 wide
band = (0, 172, 640, 360); tw, th = 640, 188               # of the picture at 640 wide
W, H = 1280, 32 + 2 * (28 + ch) + 2 * (28 + th)
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
head = 'The ground under the machine at rest after the strike: lowered left, not lowered right.'
assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
d.text((6, 3), head, font=F, fill=(255, 255, 255))
pairs = (('ZW', 'lowered'), ('ZN', 'not lowered'))
y = 32
for f in (11690, 11704):
    for j, (t, what) in enumerate(pairs):
        d.text((j * cw + 6, y + 1), f'{f}: {what}, real size', font=F, fill=(255, 255, 255))
        im.paste(Image.open(f'/tmp/p197hd-{f}-{t}.png').convert('RGB').crop(box), (j * cw, y + 28))
    y += 28 + ch
for f in (11690, 11704):
    for j, (t, what) in enumerate(pairs):
        d.text((j * tw + 6, y + 1), f'{f}: {what}, at one third', font=F, fill=(200, 200, 200))
        im.paste(Image.open(f'/tmp/p197hd-{f}-{t}.png').convert('RGB').resize((640, 360), Image.LANCZOS).crop(band), (j * tw, y + 28))
    y += 28 + th
assert W * H <= 1150000, W * H
im.save('/tmp/p674/out/sheet-152-the-lowered-ground.png'); print(152, im.size, W * H)
