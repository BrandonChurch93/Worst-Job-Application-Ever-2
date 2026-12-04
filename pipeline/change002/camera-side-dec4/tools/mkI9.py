import sys
from PIL import Image, ImageDraw, ImageFont
tag, hd, top, out, head = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:]
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
except Exception: F=FB=ImageFont.load_default()
W=1400; tw,th=456,259; gap=10; hh=22+17*(len(head)-1)+8
S=Image.new('RGB',(W,hh+2*(th+18)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((8,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((8,24+17*i),l,fill=(225,225,225),font=F)
cuts={8400:((940,570),(400,265)),8620:((750,520),(430,265))}
for r,f in enumerate((8400,8620)):
    y=hh+r*(th+18)
    a=Image.open(f'{hd}/f{f:06d}.png').convert('RGB'); t=Image.open(f'{top}/f{f:06d}.png').convert('RGB')
    (cx,cy),(tx,ty)=cuts[f]
    tiles=[(a.resize((tw,th),Image.LANCZOS),f'{f} whole frame, small'),(a.crop((cx-tw//2,cy-th//2,cx-tw//2+tw,cy-th//2+th)),f'{f} real-size cut of the 1920 frame'),(t.crop((tx-tw//2,ty-th//2,tx-tw//2+tw,ty-th//2+th)),f'{f} from above (proof lens, not in the film), 960 frame cut')]
    for c,(im,lab) in enumerate(tiles):
        x=5+c*(tw+gap); d.text((x+2,y+1),lab,fill=(255,220,120),font=F); S.paste(im,(x,y+17))
S.save(out); print(S.size, S.size[0]*S.size[1]/1e6)
