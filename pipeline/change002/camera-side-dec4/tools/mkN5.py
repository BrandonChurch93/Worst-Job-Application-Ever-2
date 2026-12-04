from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
GAP, LAB, HEAD = 4, 16, 62
PW, PH = 360, 560
W = 1340; H = HEAD + LAB + PH + LAB + 142 + 4
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
Y = (255, 220, 120)
d.text((6, 4), 'SHEET N5  THE CUT 9863 TO 9864 AT REAL SIZE, THE CAP ON 9929, AND WHERE THE GREY WEDGES GO   DARK ROOM   FINAL unless marked draft', font=bold(13), fill=(255, 255, 255))
d.text((6, 24), 'Trial, nothing committed. Local join j20 f5f81ab1 with the one scratch line of focus B on the room row (9864 to 9929). Frames drawn 1920 by 1080.', font=font(12), fill=(210, 210, 210))
d.text((6, 41), 'MEASURED by the lens record: 9863 eye 36 degrees over the floor, 9864 eye 8 degrees; the two eyes stand 8 degrees apart round him. He, tip to shoe, by eye on the cuts: about 440 px on 9863, about 350 px on 9864.', font=font(12), fill=(210, 210, 210))
y = HEAD
for i, (f, (bx, by), name) in enumerate([(9863, (250, 330), 'row behind, last'), (9864, (190, 470), 'room row, first')]):
    x = GAP + i * (PW + GAP)
    src = Image.open(f'/tmp/k1/sd166/f{f:06d}.png').convert('RGB')
    assert d.textlength(f'{f} he, x {bx} to {bx + PW}, y {by} to {by + PH}: {name}', font=bold(10)) < PW - 4
    d.text((x + 2, y + 1), f'{f} he, x {bx} to {bx + PW}, y {by} to {by + PH}: {name}', font=bold(10), fill=Y)
    im.paste(src.crop((bx, by, bx + PW, by + PH)), (x, y + LAB))
RX = GAP + 2 * (PW + GAP); RW = W - RX - GAP
tw = (RW - 2 * GAP) // 3; th = round(tw * 9 / 16)
for i, f in enumerate((9863, 9864, 9929)):
    x = RX + i * (tw + GAP)
    d.text((x + 2, y + 1), f'{f} whole, shown {tw} by {th}', font=bold(11), fill=Y)
    im.paste(Image.open(f'/tmp/k1/sd166/f{f:06d}.png').convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + LAB))
y2 = y + LAB + th + 6
cx, cy, cw, ch = 1040, 470, RW, 210
d.text((RX + 2, y2 + 1), f'9929 the cap at render pixels, x {cx} to {cx + cw}, y {cy} to {cy + ch}', font=bold(11), fill=Y)
im.paste(Image.open('/tmp/k1/sd166/f009929.png').convert('RGB').crop((cx, cy, cx + cw, cy + ch)), (RX, y2 + LAB))
y3 = y2 + LAB + ch + 8
lines = ['MEASURED on 9929: the word 168 px wide, letters about 13 px tall, brightest quarter (245,250,251).',
         'WEDGES (bottom row): the grey wedges under his feet at x 70 to 400, y 830 to 1080.',
         'MEASURED by two switch draws on 9900 (draft): they stay with arena-wounds not drawn and with',
         'arena-ground not drawn. STATED from the code, not yet drawn: they are the raised ring of ground',
         'of the charge (finish-quake, src/boss/finish/quake.ts), which settles from 0.3 s to 1.6 s after',
         'the fire, frames 9856 to 9934, on a smooth curve.',
         'PALE BLOCK lower right (x 1640 to 1920, y 800 to 1080): MEASURED, with arena-wounds not drawn',
         '72,690 of its 78,400 px change and the block is gone. It is a plate of the wreck (src/arena/wounds).']
for i, t in enumerate(lines):
    d.text((RX + 2, y3 + i * 15), t, font=font(11), fill=(225, 225, 225))
yw = HEAD + LAB + PH
T = [(9900, 'sd173/none-f009900.png', 'draft'), (9905, 'sd170/f009905.png', 'draft'), (9910, 'sd170/f009910.png', 'draft'), (9915, 'sd170/f009915.png', 'draft'), (9920, 'sd170/f009920.png', 'draft'), (9925, 'sd170/f009925.png', 'draft'), (9929, 'sd166/f009929.png', 'FINAL')]
ww = (W - 8 * GAP) // 7; wh = round(ww * 250 / 330)
for i, (f, p, tier) in enumerate(T):
    x = GAP + i * (ww + GAP)
    d.text((x + 2, yw + 1), f'{f} {tier}, corner at {ww} by {wh}', font=bold(10), fill=Y)
    im.paste(Image.open('/tmp/k1/' + p).convert('RGB').crop((70, 830, 400, 1080)).resize((ww, wh), Image.LANCZOS), (x, yw + LAB))
assert yw + LAB + wh <= H and y3 + len(lines) * 15 <= yw, (y3 + len(lines) * 15, yw, wh, H)
assert W * H <= 1150000 and W <= 1400, (W, H, W * H)
im.save('/tmp/k1/sheetN5-pair-cap-wedges.png'); print(W, H, W * H, tw, th, ww, wh)
