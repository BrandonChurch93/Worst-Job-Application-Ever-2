import json,sys,os
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,12); f2=ImageFont.truetype(F,11); fh=ImageFont.truetype(F,12)
D=json.load(open('/tmp/all-discs.json'))
C=186; H=150; LH=32; HEAD=38
FR=[7043,7046,7049,7052,7055,7058,7061,7064]
ROWS=json.loads(sys.argv[1]); out=sys.argv[2]; head=sys.argv[3]
S=Image.new('RGB',(1500,HEAD+len(ROWS)*(H+LH)),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(head.split('|')): d.text((4,4+i*16),l,font=fh,fill=(230,230,230))
for r,(dr,l1,l2,col) in enumerate(ROWS):
    for i,f in enumerate(FR):
        k='%.2f'%((f-4758)/60+0.0001); x,y,rr=D[str(f)][1]
        p=f'/tmp/{dr}/ab-{k}.png'
        if not os.path.exists(p): continue
        im=Image.open(p).convert('RGB')
        x0=int(min(max(x-C/2,0),1920-C)); y0=int(min(max(y-H/2,0),1080-H))
        cx=i*187+2; cy=HEAD+r*(H+LH)
        S.paste(im.crop((x0,y0,x0+C,y0+H)),(cx,cy))
        d.text((cx+2,cy+H+2),f'{f}  {l1}',font=f1,fill=tuple(col))
        d.text((cx+2,cy+H+16),l2,font=f2,fill=tuple(col))
S.save(out); print(S.size,S.size[0]*S.size[1])
