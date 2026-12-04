from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
TW, TH, LAB, GAP, HEAD = 212, 119, 16, 4, 62
CW, CH = 428, 380
CUTS = [(9158, 'to flurry'), (9667, 'to the dive'), (9781, 'to the low view'), (9838, 'the fire'), (9864, 'to the room row'), (9930, 'to the end view')]
W = 6 * TW + 7 * GAP; H = HEAD + 3 * (TH + LAB) + LAB + LAB + CH + 2
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET P  SIX HARD CUTS AT THE FINAL SETTING, AND 9305 TO 9307 AT REAL SIZE  DARK ROOM  FINAL (24 steps a frame)', font=bold(14), fill=(255, 255, 255))
d.text((6, 24), 'Top: whole frames, drawn 960 by 540, shown 212 by 119; each cut as three: the frame before, the CUT frame, the frame after. Local join j20 f5f81ab1, not pushed, nothing changed.', font=font(12), fill=(210, 210, 210))
d.text((6, 41), 'MEASURED by the lens record of 162 frames: no frame holds two shots. Bottom: the hard cut 9306 (crown to landed), drawn 1920 by 1080, cut at render pixels around the arrow.', font=font(12), fill=(210, 210, 210))
for i, (c, name) in enumerate(CUTS):
    y = HEAD + (i // 2) * (TH + LAB)
    for k, f in enumerate((c - 1, c, c + 1)):
        x = GAP + ((i % 2) * 3 + k) * (TW + GAP)
        t = f'{f}' if k != 1 else f'{f} CUT {name}'
        d.text((x + 2, y + 1), t, font=bold(11), fill=(255, 220, 120) if k != 1 else (255, 150, 90))
        im.paste(Image.open(f'/tmp/k1/sd164/f{f:06d}.png').convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y + LAB))
y = HEAD + 3 * (TH + LAB) + 4
BOX = {9305: None, 9306: None, 9307: None}
import json, os
BOX = json.load(open('/tmp/k1/p-box.json'))
for k, f in enumerate((9305, 9306, 9307)):
    x = GAP + k * (CW + GAP)
    bx, by = BOX[str(f)]
    t = f'{f} real size, x {bx} to {bx + CW}, y {by} to {by + CH}' + (' (shot crown)' if f == 9305 else ' (shot landed)')
    assert d.textlength(t, font=bold(11)) < CW - 4, t
    d.text((x + 2, y + 1), t, font=bold(11), fill=(255, 220, 120))
    im.paste(Image.open(f'/tmp/k1/sd171/f{f:06d}.png').convert('RGB').crop((bx, by, bx + CW, by + CH)), (x, y + LAB))
for yy, tt, ff in ((4, None, None),): pass
assert W * H <= 1150000 and W <= 1400, (W, H, W * H)
im.save('/tmp/k1/sheetP-cuts-final.png'); print(W, H, W * H)
