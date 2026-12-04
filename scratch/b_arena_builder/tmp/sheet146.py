# Sheets 146 to 148: after the cut, every fourth frame, with the stiller ground above and as it is below; sheet 149: the pair 11725 | 11726 at real size, with.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
def sheet(no, frames):
    W, H = 1440, 32 + 2 * (30 + 270)
    im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
    head = 'After the cut, every fourth frame: the stiller ground above, as it is below; the film\'s own lens, half size, as drawn.'
    assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
    d.text((6, 3), head, font=F, fill=(255, 255, 255))
    for j, (t, what) in enumerate((('W5', 'the stiller ground'), ('N5', 'as it is'))):
        for i, f in enumerate(frames):
            x, y = i * 480, 32 + j * 300
            d.text((x + 6, y + 2), f'{f}: {what}', font=F, fill=(255, 255, 255))
            im.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').resize((480, 270), Image.LANCZOS), (x, y + 30))
    assert W * H <= 1150000
    im.save(f'/tmp/p674/out/sheet-{no}-after-the-cut.png'); print(no, im.size, W * H)
sheet(146, (11706, 11710, 11714)); sheet(147, (11718, 11722, 11726)); sheet(148, (11730, 11734))
W, H = 960, 32 + 2 * (30 + 540)
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
head = 'The pair 11725 | 11726, the stiller ground: the film\'s own lens, real size, as drawn.'
assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
d.text((6, 3), head, font=F, fill=(255, 255, 255))
for i, f in enumerate((11725, 11726)):
    y = 32 + i * 570
    d.text((6, y + 2), f'{f}', font=F, fill=(255, 255, 255))
    im.paste(Image.open(f'/tmp/p197-{f}-W5.png').convert('RGB'), (0, y + 30))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/out/sheet-149-the-pair.png'); print(149, im.size, W * H)
