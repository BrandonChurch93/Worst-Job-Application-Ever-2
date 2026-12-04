import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, dst, tag = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(dst, exist_ok=True)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
for i, f in enumerate(sorted(glob.glob(src + '/*.png'))):
    im = Image.open(f).convert('RGB'); d = ImageDraw.Draw(im)
    t = tag + ' film ' + str(int(os.path.basename(f)[1:7]))
    tw = d.textlength(t, font=font)
    d.rectangle((0, 0, tw + 8, 22), fill=(0, 0, 0)); d.text((4, 2), t, fill=(255, 255, 255), font=font)
    im.save('%s/%03d.png' % (dst, i))
