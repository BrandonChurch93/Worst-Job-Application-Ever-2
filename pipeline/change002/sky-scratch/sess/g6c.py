import sys, os, numpy as np
sys.argv=['x']
sys.path.insert(0,'/tmp/sess')
from g6b import *
Pn=np.asarray(P).astype(int); al=Pn[...,3]; solid=al>200
bg=np.array([231,228,221]); letter=solid&(np.abs(Pn[...,:3]-bg).sum(axis=2)>571/2)
print('letter px',int(letter.sum()))
ys,xs=np.nonzero(solid); BX=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
fr=range(8685,8746)
C={f:np.asarray(Image.open(G+f'cover-{f}.png').convert('L')).astype(int) for f in fr}
def shift(m,dx,dy):
    o=np.zeros_like(m); H,W=m.shape
    o[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=m[max(0,-dy):H+min(0,-dy),max(0,-dx):W+min(0,-dx)]
    return o
def counts(dx,dy):
    L=shift(letter,dx,dy); A=shift(al,dx,dy)
    out={}
    for f in fr:
        cut=np.rint(A*(255-C[f])/255)!=A
        out[f]=(int((cut&L).sum()), int(cut.sum()))
    return out
def gap(dx,dy):
    for m in range(0,300):
        x0,y0,x1,y1=BX[0]+dx-m,BX[1]+dy-m,BX[2]+dx+m,BX[3]+dy+m
        hit=[f for f in fr if (C[f][max(0,y0):y1,max(0,x0):x1]>0).any()]
        if hit: return m,hit[0],hit[-1]
tries=[('a',-200,0,(780,660,1060,880)),('b',0,216,(846,860,1126,1080))]
res={}
for n,dx,dy,cr in tries:
    c=counts(dx,dy); res[n]=c
    print(n,'dx',dx,'dy',dy,'frames with any panel pixel under the arrow',sum(1 for f in fr if c[f][1]>0),'with a letter pixel',sum(1 for f in fr if c[f][0]>0),'nearest the arrow comes to the solid box (px, first and last frame at that reach)',gap(dx,dy), 'four frames',[c[f] for f in (8715,8721,8724,8727)])
c=counts(0,0); print('as built: frames with panel px cut',sum(1 for f in fr if c[f][1]>0),'letter',sum(1 for f in fr if c[f][0]>0),[c[f][0] for f in (8715,8721,8724,8727)])
if os.environ.get('PIC'):
    Fh=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
    W=1280; cw=320; hh=18
    im=Image.new('RGB',(W,2*(hh+180+220+hh)),(20,20,20)); d=ImageDraw.Draw(im); Wh=(238,238,238)
    heads={'a':'TRY (a) SIDEWAYS ONLY: panel 200 px to the left, box x 628 to 892, y 766 to 828. Top: whole frame at 1/6 size, red = the crop. Below: crop x 780 to 1060, y 660 to 880, real size.',
           'b':'TRY (b) DOWN ONLY: lower edge at y 1044, box x 828 to 1092, y 982 to 1044 (up only: no clear place). Top: whole frame at 1/6 size, red = the crop. Below: crop x 846 to 1126, y 860 to 1080, real size.'}
    for j,(n,dx,dy,cr) in enumerate(tries):
        y=j*(hh+180+220+hh); d.text((4,y+3),heads[n],fill=Wh,font=Fh)
        for i,f in enumerate((8715,8721,8724,8727)):
            a=placed(f,dx,dy); x=i*cw
            small=a.resize((320,180),Image.LANCZOS); ds=ImageDraw.Draw(small); ds.rectangle([cr[0]/6,cr[1]/6,cr[2]/6-1,cr[3]/6-1],outline=(255,0,0))
            im.paste(small,(x,y+hh)); im.paste(a.crop(cr),(x+20,y+hh+180))
            d.text((x+20,y+hh+180+220+3),f'frame {f}: {res[n][f][0]} of 1174 letter pixels, MEASURED',fill=Wh,font=Fh)
    im.save('/tmp/sess/H/order-g6.png'); print(im.size, im.size[0]*im.size[1])
