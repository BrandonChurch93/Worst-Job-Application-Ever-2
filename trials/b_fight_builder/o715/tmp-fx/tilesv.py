# python3 /tmp/fx/tilesv.py out.png "line|line" tag:frame:cx:cy:w:h:label ...   real size cuts (FILM px, from 1920x1080 frames), centre and size said per tile
import sys
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cap=sys.argv[2].split('|'); items=[i.split(':') for i in sys.argv[3:]]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
band=18; H=max(int(q[5]) for q in items); W=sum(int(q[4]) for q in items)
S=Image.new('RGB',(W,H+band+15*len(cap)+6),(16,16,16)); d=ImageDraw.Draw(S); x=0
for q in items:
    im=Image.open(f'{D}/{q[0]}-f{int(q[1]):06d}.png').convert('RGB'); assert im.size==(1920,1080), im.size
    w,h=int(q[4]),int(q[5]); cx=min(max(int(q[2]),w//2),1920-w//2); cy=min(max(int(q[3]),h//2),1080-h//2)
    print(q[1],'cut x',cx-w//2,'to',cx-w//2+w,'y',cy-h//2,'to',cy-h//2+h)
    S.paste(im.crop((cx-w//2,cy-h//2,cx-w//2+w,cy-h//2+h)),(x,0)); d.line([x,0,x,H],fill=(16,16,16),width=2)
    d.text((x+4,H+2),f'{q[1]}  '+q[6],font=font,fill=(255,255,255)); x+=w
y=H+band+3
for k,l in enumerate(cap): d.text((5,y+15*k),l,font=small,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
