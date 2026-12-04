# python3 /tmp/fx/half2.py out.png "line|line" tag:frame tag:frame   whole frames at half size, each label in a band BELOW its picture, caption lines below all
import sys
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; cap=sys.argv[2].split('|'); items=sys.argv[3:]
B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); R=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
band=18; H=(540+band)*len(items)+15*len(cap)+6
S=Image.new('RGB',(960,H),(16,16,16)); d=ImageDraw.Draw(S)
for i,it in enumerate(items):
    q=it.split(':'); t,f=q[0],q[1]
    im=Image.open(f'b4/{t}-f00{f}.png').convert('RGB').resize((960,540),Image.LANCZOS); y=(540+band)*i; S.paste(im,(0,y))
    d.text((5,y+541),f'{f}  whole frame, half size' + ('  '+q[2] if len(q)>2 else ''),font=B,fill=(255,255,255))
y=(540+band)*len(items)+3
for n,l in enumerate(cap): d.text((5,y+15*n),l,font=R,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6)
