from PIL import Image, ImageDraw, ImageFont
f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
f1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
W, H = 640, 360
note = {9863: '9863 last frame of row behind, DRAFT', 9864: '9864 first frame of row room, DRAFT', 9929: '9929 last frame of row room, DRAFT', 9930: '9930 first frame of the rise, DRAFT'}
S = Image.new('RGB', (2 * W, 40 + 2 * H), (18, 18, 20)); d = ImageDraw.Draw(S)
d.text((6, 3), 'SHEET N3  THE CUTS INTO AND OUT OF ROW ROOM, NEAR SIDE: film frames 9863 beside 9864, 9929 beside 9930  DARK ROOM  DRAFT setting (2 steps a frame)', font=f2, fill=(255, 255, 255))
d.text((6, 22), 'Local join j20 f5f81ab1, not pushed. Whole frames at a third of film size (640 by 360). Draft: moving things show twice; it is drawn to show which things are in the room, not the finish.', font=f1, fill=(210, 210, 210))
for i, f in enumerate((9863, 9864, 9929, 9930)):
    x0, y0 = (i % 2) * W, 40 + (i // 2) * H
    S.paste(Image.open('/tmp/k1/sd156/f%06d.png' % f).convert('RGB').resize((W, H), Image.LANCZOS), (x0, y0))
    t = note[f]; w = d.textlength(t, font=f2); d.rectangle((x0 + 2, y0 + 2, x0 + w + 10, y0 + 19), fill=(0, 0, 0)); d.text((x0 + 6, y0 + 3), t, font=f2, fill=(255, 220, 90))
assert S.size[0] * S.size[1] <= 1150000
S.save('/tmp/k1/sheetN3-room-cuts.png'); print(S.size, S.size[0] * S.size[1])
