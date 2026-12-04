# The strip at real size: 12 crops, 4 x 3, cut 1:1 from 1920 px frames. python3 strip.py out.png cx cy
import sys, os
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'; cx,cy=int(sys.argv[2]),int(sys.argv[3]); cw,ch=371,250
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
S=Image.new('RGB',(4*cw,3*ch+18),(16,16,16)); d=ImageDraw.Draw(S)
names={9180:'contact',9181:'held',9182:'other arm comes',9183:'contact',9184:'held',9185:'other arm comes',9186:'contact',9187:'other arm comes',9188:'contact',9189:'other arm comes',9190:'contact, the last',9191:'held'}
for i,f in enumerate(range(9180,9192)):
    p=f'{D}/H-f{f:06d}.png'; x,y=(i%4)*cw,(i//4)*ch
    if os.path.exists(p): S.paste(Image.open(p).convert('RGB').crop((cx-cw//2,cy-ch//2,cx-cw//2+cw,cy-ch//2+ch)),(x,y))
    t=f'{f} {names[f]}'; w=d.textlength(t,font=F(13)); d.rectangle([x+2,y+2,x+w+10,y+19],fill=(0,0,0)); d.text((x+6,y+3),t,font=F(13),fill=(255,255,255))
    d.line([x,y,x,y+ch],fill=(16,16,16),width=2); d.line([x,y,x+cw,y],fill=(16,16,16),width=2)
d.text((4,3*ch+2),"Film frames 9180 to 9191 in a row, cut 1:1 from 1920 px frames (real size). THE FIGHT HELPER'S OWN LENS, not the film's. Local dc9aa724 (rings small and short), not pushed. Draft tier.",font=F(12),fill=(235,235,235))
S.save(sys.argv[1]); print(S.size, round(S.size[0]*S.size[1]/1e6,3),'MP')
