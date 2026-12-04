from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
W, HEAD, LAB = 1296, 46, 18
BOX = (610, 530, 1250, 930)
H = HEAD + LAB + 400 + LAB + 360 + 4
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET L2  THE FOCUS ON THE LYING ARROW ON THE MELTED FIGURE, row lies-near  DARK ROOM  FINAL setting (24 steps a frame)', font=bold(13), fill=(255, 255, 255))
d.text((6, 24), 'Local join j20 f5f81ab1 (camera a9dae8a9 + fight 698f8afa + acting e320a15f + boss c3668edf + wreck e243cbdc), not pushed. Before: full opening. After: opening 0.15. Cuts x 610..1250, y 530..930.', font=font(12), fill=(210, 210, 210))
for i, (s, t) in enumerate((('sd155', 'BEFORE, full opening'), ('sd154', 'AFTER, opening 0.15'))):
    a = Image.open(f'/tmp/k1/{s}/f008450.png').convert('RGB')
    x = 4 + i * 646
    d.text((x + 2, HEAD + 1), f'8450 {t}, render pixels', font=bold(12), fill=(255, 220, 120))
    im.paste(a.crop(BOX), (x, HEAD + LAB))
for i, f in enumerate((8420, 8480)):
    x = 4 + i * 646
    y = HEAD + LAB + 400
    d.text((x + 2, y + 1), f'{f} AFTER, whole at a third of film size (640 by 360)', font=bold(12), fill=(255, 220, 120))
    im.paste(Image.open(f'/tmp/k1/sd154/f00{f}.png').convert('RGB').resize((640, 360), Image.LANCZOS), (x, y + LAB))
assert W * H <= 1150000, (W, H, W * H)
im.save('/tmp/k1/sheetL2-liesnear-melted.png'); print(W, H, W * H)
