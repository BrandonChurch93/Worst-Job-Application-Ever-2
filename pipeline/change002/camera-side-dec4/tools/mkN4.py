from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
TW, GAP, LAB, HEAD = 330, 4, 16, 62
WH, CH, MH = 186, 150, 370
T = [(9866, 'sd166', 'focus B, opening 0.3', (1170, 535), (150, 440)), (9928, 'sd166', 'focus B, opening 0.3', (1215, 525), (95, 420)), (9900, 'sd157', 'focus B, opening 0.3 (sheet N2)', (1185, 530), (150, 430)), (9900, 'sd167', 'focus B, opening 0.2', (1185, 530), (150, 430))]
W = 4 * TW + 5 * GAP; H = HEAD + (LAB + WH) + (LAB + CH) + (LAB + MH) + 2
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET N4  THE ROOM ROW, NEAR SIDE: FOCUS B ON 9866 AND 9928, AND OPENING 0.2 ON 9900   DARK ROOM   FINAL (24 steps a frame)', font=bold(13), fill=(255, 255, 255))
d.text((6, 24), 'Trial, nothing committed. Local join j20 f5f81ab1 with one scratch line: the room row sharp on the cap, sharp: [394, 88, 75], open: 0.3 (0.2 in the last column).', font=font(12), fill=(210, 210, 210))
d.text((6, 41), 'Top: whole frame, shown 330 by 186. Middle: the word at render pixels. Bottom: he at render pixels. Frames drawn 1920 by 1080.', font=font(12), fill=(210, 210, 210))
for i, (f, dn, what, (cx, cy), (mx, my)) in enumerate(T):
    x = GAP + i * (TW + GAP)
    src = Image.open(f'/tmp/k1/{dn}/f{f:06d}.png').convert('RGB')
    y = HEAD
    d.text((x + 2, y + 1), f'{f}  {what}', font=bold(11), fill=(255, 220, 120))
    im.paste(src.resize((TW, WH), Image.LANCZOS), (x, y + LAB))
    y += LAB + WH
    d.text((x + 2, y + 1), f'{f} word, x {cx} to {cx + TW}, y {cy} to {cy + CH}', font=bold(11), fill=(255, 220, 120))
    im.paste(src.crop((cx, cy, cx + TW, cy + CH)), (x, y + LAB))
    y += LAB + CH
    d.text((x + 2, y + 1), f'{f} he, x {mx} to {mx + TW}, y {my} to {my + MH}', font=bold(11), fill=(255, 220, 120))
    im.paste(src.crop((mx, my, mx + TW, my + MH)), (x, y + LAB))
assert W * H <= 1150000 and W <= 1400, (W, H, W * H)
im.save('/tmp/k1/sheetN4-room-focusB.png'); print(W, H, W * H)
