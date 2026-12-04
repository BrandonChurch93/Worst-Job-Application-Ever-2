# python3 /tmp/fx/stack.py out.png "line|line" a.png b.png ...   stack pictures, caption lines below all
import sys
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; cap=sys.argv[2].split('|'); ims=[Image.open(p).convert('RGB') for p in sys.argv[3:]]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
W=max(i.size[0] for i in ims); H=sum(i.size[1] for i in ims)+17*len(cap)+10
S=Image.new('RGB',(W,H),(16,16,16)); y=0
for i in ims: S.paste(i,(0,y)); y+=i.size[1]
d=ImageDraw.Draw(S)
for n,l in enumerate(cap): d.text((6,y+5+17*n),l,font=f,fill=(235,235,235))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
