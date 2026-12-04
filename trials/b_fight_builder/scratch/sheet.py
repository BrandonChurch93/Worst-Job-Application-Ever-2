# Blocking sheet: up to 15 tiles (5 x 3) and four 1:1 crops. python3 sheet.py out.png
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b1'
conf=json.load(open(os.path.join(D,'sheet.json')))
COLS=conf.get('cols',5); ROWS=conf.get('rows',3); W=1485; tw=W//COLS; th=round(tw*9/16); cw,ch=371,270
conf['tiles']=[t for t in conf['tiles'] if os.path.exists(os.path.join(D,t[0]))]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
S=Image.new('RGB',(W,th*ROWS+ch),(16,16,16))
d=ImageDraw.Draw(S)
def label(x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+17],fill=(0,0,0)); d.text((x+4,y+1),t,font=f,fill=(255,255,255))
for i,(fn,frame,name) in enumerate(conf['tiles'][:COLS*ROWS]):
    p=os.path.join(D,fn)
    x,y=(i%COLS)*tw,(i//COLS)*th
    if os.path.exists(p): S.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y))
    label(x+2,y+2,f'{frame} {name}',small)
for i,(fn,frame,name,cx,cy) in enumerate(conf['crops'][:4]):
    p=os.path.join(D,fn); x,y=i*cw+ (0 if i<3 else 1),th*ROWS
    if os.path.exists(p):
        im=Image.open(p).convert('RGB'); cx=min(max(cx,cw),1920-cw); cy=min(max(cy,ch),1080-ch)
        S.paste(im.crop((cx-cw,cy-ch,cx+cw,cy+ch)).resize((cw,ch),Image.LANCZOS),(x,y))
    label(x+2,y+2,f'{frame} {name}, near lens at 1/2')
    d.line([x,y,x,y+ch],fill=(16,16,16),width=2)
S.save(sys.argv[1]); print(S.size, S.size[0]*S.size[1]/1e6,'MP')
