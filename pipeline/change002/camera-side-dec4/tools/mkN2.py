from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
W, HEAD, LAB = 1300, 46, 18
H = HEAD + LAB + 540 + LAB + 230 + 4
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET N2  ROW ROOM, NEAR SIDE: THE FOCUS FOR THE WORD, film frame 9900  DARK ROOM  FINAL setting (24 steps a frame)', font=bold(14), fill=(255, 255, 255))
d.text((6, 25), 'Local join j20 f5f81ab1, not pushed. AS IT IS: focus on his palms, full opening. TRIAL B: focus on the word, opening 0.3. TRIAL C: focus between him and the word, opening 0.3. Trials not committed.', font=font(12), fill=(210, 210, 210))
V = (('sd152', 'AS IT IS'), ('sd157', 'TRIAL B'), ('sd158', 'TRIAL C'))
A = {s: Image.open(f'/tmp/k1/{s}/f009900.png').convert('RGB') for s, _ in V}
d.text((6, HEAD + 1), '9900 TRIAL B, whole at half of film size (960 by 540)', font=bold(12), fill=(255, 220, 120))
im.paste(A['sd157'].resize((960, 540), Image.LANCZOS), (4, HEAD + LAB))
x = 968
for i, (s, t) in enumerate(V):
    y = HEAD + i * (LAB + 110)
    d.text((x + 2, y + 1), f'9900 {t}: the word at render pixels', font=bold(12), fill=(255, 220, 120))
    im.paste(A[s].crop((1195, 553, 1195 + 328, 663)), (x, y + LAB))
y = HEAD + 3 * (LAB + 110) + 6
for j, t in enumerate(open('/tmp/k1/n2notes.txt').read().split('\n')):
    d.text((x + 2, y + j * 14), t, font=font(11), fill=(225, 225, 225))
y = HEAD + LAB + 540
for i, (s, t) in enumerate(V):
    x = 4 + i * 432
    d.text((x + 2, y + 1), f'9900 {t}: he at render pixels', font=bold(12), fill=(255, 220, 120))
    im.paste(A[s].crop((150, 520, 578, 750)), (x, y + LAB))
assert W * H <= 1150000, (W, H, W * H)
im.save('/tmp/k1/sheetN2-room-focus.png'); print(W, H, W * H)
