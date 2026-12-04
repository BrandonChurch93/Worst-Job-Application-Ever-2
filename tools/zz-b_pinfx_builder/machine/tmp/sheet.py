import sys
from PIL import Image, ImageDraw, ImageFont
# sheet.py OUT COLS SCALE CROP(x0,y0,x1,y1 or -) file:label ...
out, cols, scale, crop = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
items = [a.split(':',1) for a in sys.argv[5:]]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
ims = []
for f, l in items:
    im = Image.open(f).convert('RGB')
    if crop != '-':
        im = im.crop(tuple(int(x) for x in crop.split(',')))
    if scale != 1: im = im.resize((round(im.width*scale), round(im.height*scale)), Image.LANCZOS)
    d = ImageDraw.Draw(im); d.rectangle([0,0,10+font.getlength(l),24], fill=(0,0,0)); d.text((5,2), l, fill=(255,255,0), font=font)
    ims.append(im)
w, h = ims[0].size; rows = (len(ims)+cols-1)//cols
S = Image.new('RGB', (w*cols, h*rows), (0,0,0))
for i, im in enumerate(ims): S.paste(im, ((i%cols)*w, (i//cols)*h))
S.save(out); print(out, S.size, S.width*S.height/1e6)
