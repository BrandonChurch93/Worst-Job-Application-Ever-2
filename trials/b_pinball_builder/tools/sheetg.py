import json,sys,os
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,13); f2=ImageFont.truetype(F,13)
spec=json.load(open(sys.argv[1]))
head=spec['head']; HEAD=6+17*len(head); cols=spec['cols']; TW,TH=spec['tile']; LH=spec.get('lh',18)
n=len(spec['tiles']); rows=(n+cols-1)//cols
S=Image.new('RGB',(cols*TW,HEAD+rows*(TH+LH)),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(head):
    assert d.textlength(l,font=f2) <= cols*TW-8, ('head too long',i,d.textlength(l,font=f2))
    d.text((4,3+i*17),l,font=f2,fill=(235,235,235))
for i,t in enumerate(spec['tiles']):
    dr,f,box,lab=t[:4]; col=tuple(t[4]) if len(t)>4 else (255,235,60)
    p=dr if dr.endswith('.png') else '%s/ab-%.2f.png'%(dr,(f-4758)/60+0.0001)
    im=Image.open(p).convert('RGB')
    if box: im=im.crop(tuple(box))
    if im.size!=(TW-2,TH): im=im.resize((TW-2,TH),Image.LANCZOS)
    x=(i%cols)*TW; y=HEAD+(i//cols)*(TH+LH)
    S.paste(im,(x,y))
    assert d.textlength(lab,font=f1) <= TW-6, ('label too long',i,d.textlength(lab,font=f1))
    d.text((x+3,y+TH+1),lab,font=f1,fill=col)
S.save(sys.argv[2]); print(S.size,S.size[0]*S.size[1])
