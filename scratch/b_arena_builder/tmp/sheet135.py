# Sheets 135 to 141 for order 674: the strike through the low side lens, as it is (AY) and with the patch (QZ).
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
def pic(f, tag): return Image.open(f'/tmp/p197-{f}-{tag}.png').convert('RGB')
def text(d, xy, s, w, fill=(255, 255, 255)):
    assert d.textlength(s, font=F) <= w - 8, (s, d.textlength(s, font=F), w)
    d.text(xy, s, font=F, fill=fill)
HOLLOW = 'The hollow by him dims as his slab drops flat on the strike.'
n = 135
frames = list(range(11660, 11706, 2))
for k in range(0, len(frames), 8):
    part = frames[k:k + 8]
    W, H = 1280, 32 + 2 * 412
    im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
    text(d, (6, 6), f'Order 674, low side lens, played {part[0]} to {part[-1]}, as it is and with the patch. ' + HOLLOW, W)
    for i, f in enumerate(part):
        x = (i % 4) * 320; y = 32 + (i // 4) * 412
        text(d, (x + 4, y + 3), f'{f} as it is', 320, (200, 200, 200))
        im.paste(pic(f, 'AY').resize((320, 180), Image.LANCZOS), (x, y + 26))
        text(d, (x + 4, y + 209), f'{f} with the patch', 320)
        im.paste(pic(f, 'QZ').resize((320, 180), Image.LANCZOS), (x, y + 232))
    assert W * H <= 1150000
    im.save(f'/tmp/p674/sheet{n}.png'); print(n, im.size, W * H); n += 1
for f in (11668, 11672, 11686, 11702):
    W, H = 960, 30 + 26 + 540 + 26 + 540
    im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
    text(d, (6, 5), f'Order 674, low side lens, played {f}. ' + HOLLOW, W)
    text(d, (6, 34), 'as it is', W, (200, 200, 200)); im.paste(pic(f, 'AY'), (0, 56))
    text(d, (6, 600), 'with the patch', W); im.paste(pic(f, 'QZ'), (0, 622))
    assert W * H <= 1150000
    im.save(f'/tmp/p674/sheet{n}.png'); print(n, im.size, W * H); n += 1
