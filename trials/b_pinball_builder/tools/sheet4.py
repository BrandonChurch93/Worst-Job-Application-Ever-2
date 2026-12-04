import json,sys,os
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,13); f2=ImageFont.truetype(F,12); fh=ImageFont.truetype(F,13)
spec=json.load(open(sys.argv[1]))
HEAD=6+17*len(spec['head']); LH=34
H=sum(r['h']+LH for r in spec['rows'])+HEAD
S=Image.new('RGB',(1500,H),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(spec['head']): d.text((4,4+i*17),l,font=fh,fill=(230,230,230))
y=HEAD
for r in spec['rows']:
    n=len(r['tiles']); w=1500//n
    for i,t in enumerate(r['tiles']):
        dr,f,cx,cy,l1,l2,col=t[:7]; z=t[7] if len(t)>7 else 1
        k='%.2f'%((f-4758)/60+0.0001); p=f'/tmp/{dr}/ab-{k}.png'
        if not os.path.exists(p): print('missing',p); continue
        im=Image.open(p).convert('RGB')
        cw=(w-4)/z; ch=r['h']/z
        x0=int(min(max(cx-cw/2,0),im.size[0]-cw)); y0=int(min(max(cy-ch/2,0),im.size[1]-ch))
        c=im.crop((x0,y0,int(x0+cw),int(y0+ch)))
        if z!=1: c=c.resize((w-4,r['h']),Image.LANCZOS)
        S.paste(c,(i*w+2,y))
        d.text((i*w+4,y+r['h']+2),l1,font=f1,fill=tuple(col)); d.text((i*w+4,y+r['h']+17),l2,font=f2,fill=tuple(col))
    y+=r['h']+LH
S.save(sys.argv[2]); print(S.size,S.size[0]*S.size[1])
