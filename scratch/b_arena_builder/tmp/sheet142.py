# Sheet 142 for order 674: the spray on the strike, twice as tall, through the low side lens, with the patch.
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
fr = [11668, 11670, 11672, 11674, 11676, 11678, 11680, 11682]
TW, TH = 470, 262
W, H = TW * 4, 30 + 2 * (26 + TH)
im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
d.text((6, 5), 'Order 674, low side lens, the spray on the strike with the patch: the part of the 960 by 540 draw from x 400 to 870 and y 110 to 372, as drawn.', font=F, fill=(255, 255, 255))
for i, f in enumerate(fr):
    x = (i % 4) * TW; y = 30 + (i // 4) * (26 + TH)
    d.text((x + 4, y + 3), f'played {f}', font=F, fill=(255, 255, 255))
    im.paste(Image.open(f'/tmp/p197-{f}-QW.png').convert('RGB').crop((400, 110, 400 + TW, 110 + TH)), (x, y + 26))
assert W * H <= 1150000, W * H
im.save('/tmp/p674/sheet142.png'); print(im.size, W * H)
