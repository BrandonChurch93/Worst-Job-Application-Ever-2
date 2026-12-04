from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=440; TH=248; LW=264; LHH=148; FT=100
W=3*TW; H=3*LH+2*TH+LHH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def lum(im):
    a=np.asarray(im.convert('RGB').resize((960,540),Image.LANCZOS),dtype=float); l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; return '%.1f'%l.mean(), '%.1f'%l[:,640:].mean()
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(p): return Image.open(p).convert('RGB')
on66,on50,off66,off50=op('s24/y/f10166.png'),op('s24/y/f10250.png'),op('s24/x/f10167.png'),op('s24/x/f10251.png')
ap=op('../wreck-wt/references/approved-002/finish-button-left.png').crop((222,87,1920,1044))
t=lambda im: im.resize((TW,TH),Image.LANCZOS)
m=lum(on66); put(t(on66),0,0,'film frame 10166, from above, my layers ON','mean brightness: whole frame '+m[0]+', right third '+m[1])
m=lum(on50); put(t(on50),TW,0,'film frame 10250, from above, my layers ON','mean brightness: whole frame '+m[0]+', right third '+m[1])
m=lum(ap); put(t(ap),2*TW,0,'the approved picture finish-button-left.png (one scale)','mean brightness: whole '+m[0]+', right third '+m[1])
y=LH+TH
m=lum(off66); put(t(off66),0,y,'film frame 10167, from above, every layer of mine OFF','mean brightness: whole frame '+m[0]+', right third '+m[1])
m=lum(off50); put(t(off50),TW,y,'film frame 10251, from above, every layer of mine OFF','mean brightness: whole frame '+m[0]+', right third '+m[1])
z=Image.new('RGB',(TW,TH))
z.paste(on50.crop((540,72,780,127)).resize((TW,100),Image.LANCZOS),(0,0)); z.paste(on50.crop((410,285,740,396)).resize((TW,148),Image.LANCZOS),(0,100))
put(z,2*TW,y,'film frame 10250 enlarged, my layers ON','top: the words "Click to submit" (1.8 times); bottom: the arrow (1.3 times)')
y=2*(LH+TH)
for i,f in enumerate([9864,9872,9880,9888,9896]):
    put(op(f's24/x/f{f}.png').resize((LW,LHH),Image.LANCZOS),i*LW,y,f'film frame {f}, low lens','the wave of plates (small tile)')
for n,l in enumerate(open('sheet29.txt').read().split('\n')):
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet29.png'); print(S.size, S.size[0]*S.size[1]/1e6)
for k,im in (('on66',on66),('on50',on50),('off66',off66),('off50',off50),('ap',ap)): print(k, lum(im))
