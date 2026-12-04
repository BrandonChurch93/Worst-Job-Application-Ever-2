# python3 tiles2.py out.png cols tw tag:frame ...  whole frames tiled, frame number written on each
import sys,os
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cols=int(sys.argv[2]); tw=int(sys.argv[3]); th=round(tw*9/16); items=sys.argv[4:]
rows=(len(items)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*th),(16,16,16)); d=ImageDraw.Draw(S)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
for i,it in enumerate(items):
    q=it.split(':'); tag,f=q[0],int(q[1]); note=q[2] if len(q)>2 else ''
    x,y=(i%cols)*tw,(i//cols)*th
    S.paste(Image.open(f'{D}/{tag}-f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y))
    t=f'{f} {note}'.strip(); w=d.textlength(t,font=font); d.rectangle([x+2,y+2,x+w+10,y+20],fill=(0,0,0)); d.text((x+6,y+3),t,font=font,fill=(255,255,255))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
