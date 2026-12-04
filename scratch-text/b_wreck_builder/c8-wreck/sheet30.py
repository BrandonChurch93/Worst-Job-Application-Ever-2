from PIL import Image, ImageDraw, ImageFont
import numpy as np, sys
D=sys.argv[1]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=552; TH=310; LW=368; LHH=207
lines=open('sheet30.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=2*TW; H=3*LH+2*TH+LHH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def lum(im):
    a=np.asarray(im.convert('RGB').resize((960,540),Image.LANCZOS),dtype=float); l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; return '%.1f'%l.mean(), '%.1f'%l[:,640:].mean()
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2)
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f'{D}/f{f}.png').convert('RGB')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044))
t=lambda im: im.resize((TW,TH),Image.LANCZOS)
a,b,c=op(10106),op(10166),op(10250)
m=lum(a); put(t(a),0,0,'film frame 10106, from above (the camera still coming down)','day 0.75 of full; mean brightness: whole frame '+m[0])
m=lum(b); put(t(b),TW,0,'film frame 10166, from above (home view, full day)','mean brightness: whole frame '+m[0]+', right third '+m[1])
y=LH+TH
m=lum(c); put(t(c),0,y,'film frame 10250, from above (home view, he kneels at the button)','mean brightness: whole frame '+m[0]+' (target 140 or more), right third '+m[1])
m=lum(ap); put(t(ap),TW,y,'the approved picture finish-button-left.png, at the home view\'s scale','mean brightness: whole '+m[0]+', right third '+m[1])
y=2*(LH+TH)
for i,(f,l1,l) in enumerate([(9900,'low lens','the beam burning; the cut lies under its light'),(9920,'low lens','the button down in the cut, the beam over it'),(10040,'from above','the last frames of the beam, the room still dark')]):
    put(op(f).resize((LW,LHH),Image.LANCZOS),i*LW,y,f'film frame {f}, {l1}',l)
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet30.png'); print(S.size, S.size[0]*S.size[1]/1e6)
for k,im in (('10106',a),('10166',b),('10250',c),('ap',ap)): print(k, lum(im))
