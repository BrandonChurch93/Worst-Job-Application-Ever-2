# Sheet 151: the lit crack before the hull's foot, twice the draft's size, without (NB) left and with (WB) right; last row the whole picture at 640 wide.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
box = (340, 400, 660, 480); cw, ch = 640, 160
W, H = 1280, 32 + 2 * (30 + ch) + 30 + 360
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
head = 'The ground before the hull at full size: as it was left, with the lit crack right; last row the whole picture at one third.'
assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
d.text((6, 3), head, font=F, fill=(255, 255, 255))
pairs = (('NB', 'as it was'), ('WB', 'with the lit crack'))
for i, f in enumerate((11670, 11672)):
    for j, (t, what) in enumerate(pairs):
        x, y = j * cw, 32 + i * (30 + ch)
        d.text((x + 6, y + 2), f'{f}: {what}', font=F, fill=(255, 255, 255))
        im.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').crop(box).resize((cw, ch), Image.LANCZOS), (x, y + 30))
y = 32 + 2 * (30 + ch)
for j, (t, what) in enumerate(pairs):
    d.text((j * 640 + 6, y + 2), f'11680: {what}, whole picture', font=F, fill=(200, 200, 200))
    im.paste(Image.open(f'/tmp/p197-11680-{t}.png').convert('RGB').resize((640, 360), Image.LANCZOS), (j * 640, y + 30))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/out/sheet-151-the-lit-crack.png'); print(151, im.size, W * H)
