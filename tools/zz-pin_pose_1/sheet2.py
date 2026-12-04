import sys, glob, re
from PIL import Image, ImageDraw, ImageFont
# sheet2.py SRC OUT TITLE COLS "n=label,n=label"
src, out, title, W = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
marks = dict((int(a.split('=')[0]), a.split('=')[1]) for a in (sys.argv[5].split(',') if len(sys.argv) > 5 and sys.argv[5] else []))
fs = sorted(glob.glob(src + '/f*.png'))
cw, ch = 480, 270
rows = (len(fs) + W - 1) // W
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
sh = Image.new('RGB', (cw * W, ch * rows + 44), (20, 20, 20))
d = ImageDraw.Draw(sh)
d.text((10, 8), title, font=font, fill=(255, 255, 255))
for i, f in enumerate(fs):
    n = int(re.search(r'f(\d+)\.png', f).group(1)) - 3516
    im = Image.open(f).convert('RGB').resize((cw, ch), Image.LANCZOS)
    x, y = (i % W) * cw, (i // W) * ch + 44
    sh.paste(im, (x, y))
    lab = f'n {n}' + ('  ' + marks[n] if n in marks else '')
    d.rectangle([x, y, x + 20 + 15 * len(lab), y + 32], fill=(0, 0, 0))
    d.text((x + 6, y + 2), lab, font=font, fill=(255, 230, 80) if n in marks else (255, 255, 255))
sh.save(out, quality=84)
print(sh.size, len(fs))
