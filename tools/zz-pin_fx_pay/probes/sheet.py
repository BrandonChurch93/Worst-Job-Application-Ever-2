import sys, glob
from PIL import Image, ImageDraw
src, dst = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
first = int(sys.argv[5]) if len(sys.argv) > 5 else 3516
fs = sorted(glob.glob(src + '/f*.png'))
w, h = int(960 * scale), int(540 * scale)
rows = (len(fs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)
    d = ImageDraw.Draw(im); d.rectangle((0, 0, 44, 14), fill=(0, 0, 0)); d.text((4, 2), str(int(f[-10:-4]) - first), fill=(255, 255, 0))
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(dst)
print(len(fs), 'frames')
