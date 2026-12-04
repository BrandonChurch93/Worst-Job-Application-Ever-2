import sys, re, os
from PIL import Image, ImageDraw, ImageFont
# two rows: dirs A (list), B (list); frames list; cols
out = sys.argv[1]
marks = {500:'shot4.4',507:'kickBack',510:'steelHit',532:'flipperOn',534:'click2'}
rows = [("ROW ONE: the taken view, lens raised one ball", ['/tmp/r1']), ("ROW TWO: the view from 4 balls further left, lens raised one ball, his place moved", ['/tmp/v14i','/tmp/v14j'])]
fs = list(range(500,513)) + [526,530,534,537]
W = 9; cw, ch = 400, 225
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
lines = (len(fs) + W - 1) // W
H = 40 + len(rows) * (36 + lines * ch)
sh = Image.new('RGB', (cw * W, H), (20, 20, 20)); d = ImageDraw.Draw(sh)
d.text((10, 6), "piece 4, view 14, scratch, draft (fast edges double; no cell's fault): every frame 500-512, then four of the dark hold", font=font, fill=(255,255,255))
y0 = 40
for title, dirs in rows:
    d.text((10, y0 + 4), title, font=font, fill=(120, 220, 255)); y0 += 36
    for i, n in enumerate(fs):
        p = next((f'{dd}/f{n+3516:06d}.png' for dd in dirs if os.path.exists(f'{dd}/f{n+3516:06d}.png')), None)
        x, y = (i % W) * cw, y0 + (i // W) * ch
        if p: sh.paste(Image.open(p).convert('RGB').resize((cw, ch), Image.LANCZOS), (x, y))
        else: print('missing', title[:7], n)
        lab = f'n {n}' + ('  ' + marks[n] if n in marks else '')
        d.rectangle([x, y, x + 16 + 14 * len(lab), y + 30], fill=(0, 0, 0))
        d.text((x + 6, y + 2), lab, font=font, fill=(255, 230, 80) if n in marks else (255, 255, 255))
    y0 += lines * ch
sh.save(out, quality=82); print(sh.size, os.path.getsize(out))
