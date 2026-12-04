import json,sys,os
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,13); f2=ImageFont.truetype(F,12); fh=ImageFont.truetype(F,13)
D=json.load(open('/tmp/all-discs.json')); D.update(json.load(open('/tmp/discs2.json')))
spec=json.load(open(sys.argv[1]))
C=spec['w']; H=spec['h']; LH=34; per=spec['per']; HEAD=6+17*len(spec['head'])
rows=(len(spec['tiles'])+per-1)//per
S=Image.new('RGB',(1500,HEAD+rows*(H+LH)),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(spec['head']): d.text((4,4+i*17),l,font=fh,fill=(230,230,230))
step=1500//per
for i,t in enumerate(spec['tiles']):
    if not t: continue
    dr,f,l1,l2,col=t
    k='%.2f'%((f-4758)/60+0.0001); x,y,r=D[str(f)][1]
    p=f'/tmp/{dr}/ab-{k}.png'
    if not os.path.exists(p): print('missing',p); continue
    im=Image.open(p).convert('RGB')
    x0=int(min(max(x-C/2,0),1920-C)); y0=int(min(max(y-H/2,0),1080-H))
    cx=(i%per)*step+2; cy=HEAD+(i//per)*(H+LH)
    S.paste(im.crop((x0,y0,x0+C,y0+H)),(cx,cy))
    d.text((cx+2,cy+H+2),l1,font=f1,fill=tuple(col)); d.text((cx+2,cy+H+17),l2,font=f2,fill=tuple(col))
S.save(sys.argv[2]); print(S.size,S.size[0]*S.size[1])
