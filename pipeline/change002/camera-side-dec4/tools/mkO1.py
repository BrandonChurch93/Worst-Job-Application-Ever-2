from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
W, HEAD, LAB = 1300, 62, 18
FW, FH, CH = 644, 362, 110
H = HEAD + LAB + FH + LAB + CH + LAB + 135 + 6
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET O1  THE STRAY WORD OVER THE HEALTH BAR, film frame 8076, before and after  DARK ROOM  FINAL setting (24 steps a frame)', font=bold(14), fill=(255, 255, 255))
d.text((6, 25), 'Local join j20 f5f81ab1, not pushed. AFTER is a scratch change of two lines in src/pages/step4/index.ts (the wire helper\'s file), not committed, tree clean after.', font=font(12), fill=(210, 210, 210))
d.text((6, 42), 'MEASURED: 8076 before against after 2316 px differ, all inside x 901 to 1018, y 27 to 52 of the 1920 frame. Nothing else in the frame changes.', font=font(12), fill=(210, 210, 210))
B = Image.open('/tmp/k1/sd161/f008076.png').convert('RGB'); A = Image.open('/tmp/k1/sd163/f008076.png').convert('RGB')
for i, (t, p) in enumerate((('BEFORE', B), ('AFTER', A))):
    x = 4 + i * (FW + 4); y = HEAD
    d.text((x + 2, y + 1), f'8076 {t}, whole at a third of film size (644 by 362)', font=bold(12), fill=(255, 220, 120))
    im.paste(p.resize((FW, FH), Image.LANCZOS), (x, y + LAB))
    y += LAB + FH
    d.text((x + 2, y + 1), f'8076 {t}, top middle at render pixels (x 638 to 1282, y 0 to 110)', font=bold(12), fill=(255, 220, 120))
    im.paste(p.crop((638, 0, 638 + FW, CH)), (x, y + LAB))
y = HEAD + LAB + FH + LAB + CH + 4
d.text((6, y), 'Draft frames beside the pair, the top middle (x 536 to 1384, y 0 to 400) at a quarter of film size: 8075 and 8088 (low lens, no word before or after, 0 px differ), 8082 and 8087 before and after.', font=font(12), fill=(210, 210, 210))
y += LAB
tiles = [('8075 before', 'sd160/f008075.png'), ('8082 before', 'sd160/f008082.png'), ('8082 after', 'sd163/d-f008082.png'), ('8087 before', 'sd160/f008087.png'), ('8087 after', 'sd163/d-f008087.png'), ('8088 before', 'sd160/f008088.png')]
for i, (t, p) in enumerate(tiles):
    x = 4 + i * 216
    a = Image.open('/tmp/k1/' + p).convert('RGB').crop((536, 0, 1384, 400)).resize((212, 100), Image.LANCZOS)
    d.text((x + 2, y), t + ' (draft)', font=bold(11), fill=(255, 220, 120)); im.paste(a, (x, y + 14))
assert W * H <= 1150000, (W, H)
im.save('/tmp/k1/sheetO1-bar-word.png'); print(W, H, W * H)
