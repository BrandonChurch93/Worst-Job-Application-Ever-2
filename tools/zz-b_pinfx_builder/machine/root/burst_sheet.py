# Composes the two sheets for the choice of the one burst look from the kept 1920 by 1080 frames.
import sys
from PIL import Image, ImageDraw, ImageFont
R='/home/user/workspace/repo/out/work/pinfx/'
OUT='/home/user/workspace/repo/out/work/sheets/'
rows=[('burst-mine','fireworks alone'),('burst-its','bursts alone'),('burst-both','both')]
frames=[6922,6923,6924,6925,6926,6927,6928]
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except Exception: font=ImageFont.load_default()
def sheet(name, title, cols, tile, crop=None, scale=1.0):
    tw,th=tile; pad=4; lab=20; head=24
    W=pad+len(cols)*(tw+pad); H=head+len(rows)*(th+lab+pad)
    im=Image.new('RGB',(W,H),(24,24,28)); d=ImageDraw.Draw(im)
    d.text((6,5),title,fill=(235,235,235),font=font)
    for r,(dirn,label) in enumerate(rows):
        for c,f in enumerate(cols):
            src=Image.open(f'{R}{dirn}/{f}.png').convert('RGB')
            if crop: src=src.crop((crop[0],crop[1],crop[0]+tw,crop[1]+th))
            else: src=src.resize((tw,th),Image.LANCZOS)
            x=pad+c*(tw+pad); y=head+r*(th+lab+pad)
            d.text((x+2,y+3),(f'{f} {label}' if tw < 300 else f'film frame {f}: {label}'),fill=(235,235,235),font=font)
            im.paste(src,(x,y+lab))
    im.save(f'{OUT}{name}.png'); print(name, im.size, round(W*H/1e6,3),'megapixels')
cx,cy=int(sys.argv[1]),int(sys.argv[2])
sheet('pinfx-burst-real','pinfx: the burst at the save, 6922 and the six frames after; crops at real size (1920 by 1080 drawing, 1 to 1); rows: fireworks alone, bursts alone, both',frames,(204,222),crop=(cx-102,cy-111))
sheet('pinfx-burst-whole','pinfx: the burst at the save; whole frames at 0.23 of the 1920 by 1080 drawing; rows: fireworks alone, bursts alone, both',[6922,6925,6928],(442,248))
