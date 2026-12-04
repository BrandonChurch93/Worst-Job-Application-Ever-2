import sys, glob
from PIL import Image, ImageDraw, ImageFont
src, out, first, click, title = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
fs = sorted(glob.glob(src + '/f*.png'))[:25]
W, cw, ch = 5, 640, 360
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
sh = Image.new('RGB', (cw * W, ch * 5 + 50), (20, 20, 20))
d = ImageDraw.Draw(sh)
d.text((12, 8), title, font=font, fill=(255, 255, 255))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((cw, ch), Image.LANCZOS)
    x, y = (i % W) * cw, (i // W) * ch + 50
    sh.paste(im, (x, y))
    n = first + i
    k = n - click
    lab = f'n {n}  ' + ('THE CLICK' if k == 0 else (f'click {k:+d}'))
    d.rectangle([x, y, x + 300, y + 40], fill=(0, 0, 0))
    d.text((x + 8, y + 3), lab, font=font, fill=(255, 230, 80) if k == 0 else (255, 255, 255))
sh.save(out)
print(sh.size)
