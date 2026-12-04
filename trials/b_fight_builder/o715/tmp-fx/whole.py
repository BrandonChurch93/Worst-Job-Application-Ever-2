# python3 /tmp/fx/whole.py out.png cols tw "cap|lines" tag:frame:label ...   whole frames tw px wide, label below each
import sys
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cols=int(sys.argv[2]); tw=int(sys.argv[3]); cap=[c for c in sys.argv[4].split('|') if c]; items=sys.argv[5:]
th=round(tw*9/16); band=16
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12); small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
rows=(len(items)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*(th+band)+15*len(cap)+(6 if cap else 0)),(16,16,16)); d=ImageDraw.Draw(S)
for n,it in enumerate(items):
    q=it.split(':'); im=Image.open(f'{D}/{q[0]}-f{int(q[1]):06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
    x,y=(n%cols)*tw,(n//cols)*(th+band); S.paste(im,(x,y)); d.line([x,y,x,y+th],fill=(16,16,16),width=2)
    d.text((x+4,y+th+1),f'{q[1]}  '+(q[2] if len(q)>2 else ''),font=font,fill=(255,255,255))
y=rows*(th+band)+3
for k,l in enumerate(cap): d.text((5,y+15*k),l,font=small,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
