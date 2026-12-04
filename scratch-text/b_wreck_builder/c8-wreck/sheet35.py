from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=640; RH=300; TH=360
lines=open('sheet35.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=2*TW; H=2*LH+RH+TH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def lum(im):
    a=np.asarray(im.convert('RGB').resize((960,540),Image.LANCZOS),dtype=float); l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; return '%.1f'%l.mean(), '%.1f'%l[:,640:].mean()
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2)
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f's27/m/f{f}.png').convert('RGB')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044))
put(op(9990).crop((300,240,940,540)),0,0,'film frame 9990, from above, beam on, real size','the lower part of the frame; the button in the beam; the torn-up slabs along the lower edge')
put(op(10062).crop((320,240,960,540)),TW,0,'film frame 10062, from above, the beam just out, real size','the lower right of the frame; the button in the dark bed of the cut; torn-up slabs and rubble on the south lip')
y=LH+RH; t=lambda im: im.resize((TW,TH),Image.LANCZOS)
c=op(10250)
m=lum(c); put(t(c),0,y,'film frame 10250, from above, by day, whole frame','mean brightness: whole frame '+m[0]+' (target 140 or more), right third '+m[1])
m=lum(ap); put(t(ap),TW,y,'the approved picture finish-button-left.png, same scale','mean brightness: whole '+m[0]+', right third '+m[1])
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet35.png'); print(S.size, S.size[0]*S.size[1]/1e6)
