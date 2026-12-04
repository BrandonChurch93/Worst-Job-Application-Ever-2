# python3 /tmp/fx/star.py out.png  -- the star sheet: real-size cuts 9165, 9200 at 0.75 and 1.0 fist, C28's tiles, caption below
import sys
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
items=[a.split(':') for a in sys.argv[2:6]]   # tag:frame:cx:cy:label
cw,ch=360,330
lines=sys.argv[6].split('|')
th=cw*9//16; H=ch+24+th+18*len(lines)+10
S=Image.new('RGB',(cw*4,H),(16,16,16)); d=ImageDraw.Draw(S)
for n,(tag,f,cx,cy,lab) in enumerate(items):
    im=Image.open(f'{D}/{tag}-f{int(f):06d}.png').convert('RGB'); cx=int(cx); cy=int(cy)
    S.paste(im.crop((cx-cw//2,cy-ch//2,cx+cw//2,cy+ch//2)),(n*cw,0))
    d.line([n*cw,0,n*cw,ch],fill=(16,16,16),width=2)
    d.text((n*cw+6,ch+4),f'{f}  1:1  {lab}',font=font,fill=(255,255,255))
    S.paste(im.resize((cw,th),Image.LANCZOS),(n*cw,ch+24)); d.line([n*cw,ch+24,n*cw,ch+24+th],fill=(16,16,16),width=2)
for i,l in enumerate(lines): d.text((6,ch+28+th+18*i),l,font=small,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6)
