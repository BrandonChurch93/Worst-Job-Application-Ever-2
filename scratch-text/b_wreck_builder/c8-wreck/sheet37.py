from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=600; TH=338; CH=400
lines=open('sheet37.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=2*TW; H=2*LH+TH+CH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def lum(im):
    a=np.asarray(im.convert('RGB').resize((960,540),Image.LANCZOS),dtype=float); l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; return '%.1f'%l.mean(), '%.1f'%l[:,640:].mean()
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2)
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f's27/h/f{f}.png').convert('RGB')
t=lambda im: im.resize((TW,TH),Image.LANCZOS)
put(t(op(9990)),0,0,'film frame 9990, from above, while the beam burns, whole frame','the slabs torn up along both lips, as pushed; nothing new to see here')
c=op(10250); m=lum(c)
put(t(c),TW,0,'film frame 10250, from above, by day, whole frame','mean brightness: whole frame '+m[0]+' (target 140 or more), right third '+m[1])
put(c.crop((360,285,960,485)).resize((W,CH),Image.LANCZOS),0,LH+TH,'film frame 10250, from above, by day, the button and the ground round it at twice real size','the lighter grey cobbles under and left of the arrow, and the pale patch right of the button: lighter than the soot beside them')
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet37.png'); print(S.size, S.size[0]*S.size[1]/1e6)
