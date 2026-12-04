# Contact sheet of film stills: python3 mk.py OUT.png "title" cols file...   (at most 1.15 megapixels, 1500 px wide; the frame is written on each)
import sys, re, math
from PIL import Image, ImageDraw, ImageFont
out, title, cols, files = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
rows = math.ceil(len(files) / cols)
lines = title.split('\\n'); head = 18 * len(lines) + 8
w = min(1500 // cols, 720)
while True:
    h = round(w * 540 / 960)
    if cols * w * (rows * h + head) <= 1_150_000: break
    w -= 4
im = Image.new('RGB', (cols * w, rows * h + head), 'white'); d = ImageDraw.Draw(im)
for i, l in enumerate(lines): d.text((6, 4 + 18 * i), l, fill='black', font=small)
for i, f in enumerate(files):
    label = None
    if '=' in f: label, f = f.split('=', 1)
    t = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)
    x, y = (i % cols) * w, head + (i // cols) * h
    im.paste(t, (x, y))
    fr = re.search(r'f0*(\d+)\.png', f)
    txt = (label or '') + (' f' + fr.group(1) if fr else '')
    d.rectangle([x, y, x + 9 * len(txt) + 10, y + 20], fill='black'); d.text((x + 4, y + 2), txt.strip(), fill='white', font=font)
im.save(out); print(out, im.size, im.size[0] * im.size[1])
