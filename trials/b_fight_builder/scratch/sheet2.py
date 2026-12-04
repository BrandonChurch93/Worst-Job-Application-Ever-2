# Full sheet: strip of 12 (2 x 6), 14 tiles (2 x 7), four crops at real size. python3 sheet2.py conf.json out.png
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
conf=json.load(open(sys.argv[1])); D=conf['dir']
W=1484; sw,sh=W//6,conf.get('sh',150); tw,th=W//7,conf.get('th',119); cw,ch=W//4,conf.get('ch',228)
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
S=Image.new('RGB',(W,2*sh+2*th+ch+18),(16,16,16)); d=ImageDraw.Draw(S)
def label(x,y,t,f=F(12),fill=(255,255,255)):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+6,y+15],fill=(0,0,0)); d.text((x+3,y+1),t,font=f,fill=fill)
def get(fn):
    p=os.path.join(D,fn); return Image.open(p).convert('RGB') if os.path.exists(p) else None
for i,(fn,frame,name,cx,cy,zoom) in enumerate(conf['strip'][:12]):
    x,y=(i%6)*sw,(i//6)*sh; im=get(fn)
    if im:
        w,h=round(sw/zoom),round(sh/zoom); cx=min(max(cx,w//2),im.width-w//2); cy=min(max(cy,h//2),im.height-h//2)
        S.paste(im.crop((cx-w//2,cy-h//2,cx-w//2+w,cy-h//2+h)).resize((sw,sh),Image.LANCZOS),(x,y))
    label(x+2,y+2,f'{frame} {name}'); d.line([x,y,x,y+sh],fill=(16,16,16),width=2)
y0=2*sh
for i,(fn,frame,name) in enumerate(conf['tiles'][:14]):
    x,y=(i%7)*tw,y0+(i//7)*th; im=get(fn)
    if im: S.paste(im.resize((tw,th),Image.LANCZOS),(x,y))
    label(x+2,y+2,f'{frame} {name}',F(11)); d.line([x,y,x,y+th],fill=(16,16,16),width=2)
y1=y0+2*th
for i,(fn,frame,name,cx,cy) in enumerate(conf['crops'][:4]):
    x=i*cw; im=get(fn)
    if im:
        cx=min(max(cx,cw//2),im.width-cw//2); cy=min(max(cy,ch//2),im.height-ch//2)
        S.paste(im.crop((cx-cw//2,cy-ch//2,cx-cw//2+cw,cy-ch//2+ch)),(x,y1))
    label(x+2,y1+2,f'{frame} {name}'); d.line([x,y1,x,y1+ch],fill=(16,16,16),width=2)
d.text((4,y1+ch+2),conf['foot'],font=F(12),fill=(235,235,235))
S.save(sys.argv[2]); print(S.size, round(S.size[0]*S.size[1]/1e6,3),'MP')
