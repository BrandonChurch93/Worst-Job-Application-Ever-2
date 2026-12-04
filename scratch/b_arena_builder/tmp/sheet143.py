# Sheet 143 for order 674: after the cut, own 12110, the film's own lens: as it is above, with the patch below, as drawn.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
W, H = 960, 32 + 2 * (30 + 540)
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
d.text((6, 3), 'Order 674, after the cut: own 12110 (played 11719), the film\'s own lens, as drawn.', font=F, fill=(255, 255, 255)); assert d.textlength('Order 674, after the cut: own 12110 (played 11719), the film\'s own lens, as drawn.', font=F) < 950
for i, (t, lab) in enumerate((('AY', 'above: as it is'), ('QW', 'below: with the patch (the ground lies still from own 12078)'))):
    y = 32 + i * 570
    d.text((6, y + 2), lab, font=F, fill=(255, 255, 255))
    im.paste(Image.open(f'/tmp/p197-11719-{t}.png').convert('RGB'), (0, y + 30))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/sheet143.png'); print(im.size, W * H)
bb = F.getbbox('Order 674'); print('cap rows', F.getbbox('O')[3] - F.getbbox('O')[1])
