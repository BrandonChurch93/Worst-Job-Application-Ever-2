import sys, json
from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
C = json.load(open('/tmp/k1/ncuts.json'))
W, HEAD, LAB, FW, FH, CW = 1400, 62, 18, 384, 216, 304
G = (W - 2 * (FW + CW)) // 5
H = HEAD + 3 * (LAB + FH) + 4
im = Image.new('RGB', (W, H), (18, 18, 20)); d = ImageDraw.Draw(im)
d.text((6, 4), 'SHEET N  ROW ROOM OF THE FINISH: FAR SIDE BESIDE NEAR SIDE, film frames 9870, 9900, 9929  DARK ROOM  FINAL setting (24 steps a frame)', font=bold(14), fill=(255, 255, 255))
d.text((6, 24), 'Local join j20 f5f81ab1 (camera a9dae8a9 + fight 698f8afa + acting e320a15f + boss c3668edf + wreck e243cbdc), not pushed. FAR = the same tree with camera.ts of 762d1e94 (pushed head). NEAR = local 6053bcdb.', font=font(12), fill=(210, 210, 210))
d.text((6, 41), 'Each pair: the whole frame at 384 by 216, then a cut of 304 by 216 at render pixels on the word Submit. Width of the word at 1920 written on each cut.', font=font(12), fill=(210, 210, 210))
for r, f in enumerate((9870, 9900, 9929)):
    y = HEAD + r * (LAB + FH)
    x = G
    for s, side in (('sd153', 'FAR'), ('sd152', 'NEAR')):
        a = Image.open(f'/tmp/k1/{s}/f00{f}.png').convert('RGB')
        cx, cy, wd = C[f'{side}{f}']
        d.text((x + 2, y + 1), f'{f} {side} SIDE, whole', font=bold(12), fill=(255, 220, 120))
        im.paste(a.resize((FW, FH), Image.LANCZOS), (x, y + LAB)); x += FW + G
        d.text((x + 2, y + 1), f'{f} {side}, the word at real size', font=bold(12), fill=(255, 220, 120))
        im.paste(a.crop((cx - CW // 2, cy - FH // 2, cx - CW // 2 + CW, cy - FH // 2 + FH)), (x, y + LAB))
        d.rectangle((x, y + LAB + FH - 17, x + CW, y + LAB + FH), fill=(0, 0, 0)); d.text((x + 4, y + LAB + FH - 16), 'word ' + wd, font=bold(11), fill=(255, 255, 255)); x += CW + G
assert W * H <= 1150000 and W <= 1400, (W, H, W * H)
im.save('/tmp/k1/sheetN-room-far-near.png'); print(W, H, W * H)
