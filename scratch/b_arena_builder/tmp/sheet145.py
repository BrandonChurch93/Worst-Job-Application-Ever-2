# Sheet 145: the hull's ground with the break above and as it is below, the film's own lens, real size, as drawn.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
W, H = 1440, 32 + 2 * (30 + 270)
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
head = 'The ground at the hull, with the break above and as it is below: the film\'s own lens, real size, as drawn.'
assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
d.text((6, 3), head, font=F, fill=(255, 255, 255))
for j, (t, what) in enumerate((('W6', 'with the break'), ('N6', 'as it is'))):
    for i, f in enumerate((11674, 11690)):
        x, y = i * 720, 32 + j * 300
        d.text((x + 6, y + 2), f'{f}: {what}', font=F, fill=(255, 255, 255))
        im.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').crop((240, 250, 960, 520)), (x, y + 30))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/sheet145.png'); print(im.size, W * H)
