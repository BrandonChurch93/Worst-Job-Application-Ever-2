# Sheet 144: the break of the middle slab from the strike to before the cut, the film's own lens (the lowered end lens), as drawn.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
T = 'W6'
frames = (11668, 11670, 11674, 11680, 11690, 11704)
notes = {11668: 'the frame before the strike', 11670: '1 frame after the strike', 11674: '5 frames after', 11680: '11 frames after', 11690: '21 frames after', 11704: '35 frames after, before the cut'}
W, H = 3 * 480, 32 + 2 * (30 + 270) + 30 + 130
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
head = 'The middle slab breaks under the fall: the film\'s own lens, as drawn; played frames. Above at half size.'
assert d.textlength(head, font=F) < W - 12, d.textlength(head, font=F)
d.text((6, 3), head, font=F, fill=(255, 255, 255))
for i, f in enumerate(frames):
    x, y = (i % 3) * 480, 32 + (i // 3) * 300
    lab = f'{f}: {notes[f]}'
    assert d.textlength(lab, font=F) < 470, lab
    d.text((x + 6, y + 2), lab, font=F, fill=(255, 255, 255))
    im.paste(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB').resize((480, 270), Image.LANCZOS), (x, y + 30))
y = 32 + 600
for i, f in enumerate((11670, 11676, 11687)):
    lab = f'{f}: the ground at his shoes, real size'
    assert d.textlength(lab, font=F) < 470, lab
    d.text((i * 480 + 6, y + 2), lab, font=F, fill=(255, 255, 255))
    im.paste(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB').crop((0, 410, 480, 540)), (i * 480, y + 30))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/sheet144.png'); print(im.size, W * H)
