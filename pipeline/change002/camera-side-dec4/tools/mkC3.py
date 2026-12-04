from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
GAP, LAB, HEAD = 4, 14, 46
W = 1340; tw = (W - 5 * GAP) // 4; th = round(tw * 9 / 16); cw, ch = 440, 150
H = HEAD + 2 * (LAB + th) + LAB + ch + 6
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im); Y = (255, 220, 120)
t1 = 'SHEET C3  THE END OF THE PRESS: THE NEAR LENS CUTS BACK TO THE WHOLE PAGE ON 10400, THE FRAME THE PAGE STARTS TO TURN   DARK ROOM   draft tier'
assert d.textlength(t1, font=bold(13)) < W - 12
d.text((6, 4), t1, font=bold(13), fill=(255, 255, 255))
t2 = 'Trial, nothing committed. Local join j20 f5f81ab1, one scratch row in my own table, 10238 to 10400 (lens a tenth wider than on sheet C). Frames drawn 960 by 540, shown 330 by 186.'
assert d.textlength(t2, font=font(12)) < W - 12
d.text((6, 24), t2, font=font(12), fill=(210, 210, 210))
F = [10384, 10396, 10398, 10399, 10400, 10401, 10402, 10408]
for i, f in enumerate(F):
    x = GAP + (i % 4) * (tw + GAP); y = HEAD + (i // 4) * (LAB + th)
    d.text((x + 2, y + 1), f'{f} near lens' + (', last' if f == 10399 else '') if f < 10400 else f'{f} whole page' + (', first' if f == 10400 else ''), font=bold(10), fill=Y)
    im.paste(Image.open(f'/tmp/k1/sd191/f{f:06d}.png').convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + LAB))
y = HEAD + 2 * (LAB + th)
for i, (f, (bx, by)) in enumerate([(10399, (430, 350)), (10400, (270, 250)), (10401, (270, 250))]):
    x = GAP + i * (cw + GAP)
    d.text((x + 2, y + 1), f'{f} at the pixels drawn (960 wide), x {bx} to {bx + cw}, y {by} to {by + ch}', font=bold(10), fill=Y)
    im.paste(Image.open(f'/tmp/k1/sd191/f{f:06d}.png').convert('RGB').crop((bx, by, bx + cw, by + ch)), (x, y + LAB))
assert 3 * (cw + GAP) + GAP <= W and W * H <= 1150000, (W, H, W * H)
im.save('/tmp/k1/sheetC3-cut-back.png'); print(W, H, W * H)
