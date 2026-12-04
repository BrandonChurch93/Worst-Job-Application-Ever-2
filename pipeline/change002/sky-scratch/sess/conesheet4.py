from PIL import Image, ImageDraw, ImageFont
import sys, numpy as np, scipy.ndimage as nd
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
P,O,N,Rd,f,where,out=sys.argv[1:8]; f=int(f)
L=lambda t:np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
a,b,c,r=L(P),L(O),L(N),L(Rd)
mark=(r[...,0]>200)&(r[...,1]<60)&(r[...,2]<60)
orange=(b[...,0]>150)&(b[...,2]<90)&(b[...,0]-b[...,2]>90)
lab,n=nd.label(orange); face=lab==(1+int(np.argmax(nd.sum(orange,lab,range(1,n+1)))))
full=nd.binary_fill_holes(nd.binary_closing(face,iterations=6))
ring=nd.binary_dilation(full,iterations=30)&~nd.binary_dilation(full,iterations=2)
core=nd.binary_erosion(mark,iterations=1)
rim=core&ring&(b.max(2)>=40); limbs=core&(b.max(2)<60)&~rim
near=nd.binary_dilation(full,iterations=90)&~nd.binary_dilation(mark|full,iterations=4)
outm=~nd.binary_dilation(mark|full,iterations=3)
def row(x):
    t=lambda m: '(%d, %d, %d)'%tuple(round(float(v)) for v in x[m].mean(0))
    k=lambda m: int((np.abs(x-b).max(2)[m]>3).sum())
    return f'face {t(face)} {k(face)} px lit; rim {t(rim)} {k(rim)} px lit; limbs {t(limbs)} {k(limbs)} px lit; ground within 90 px {t(near)}; ground px lit {int((np.abs(x-b).max(2)[outm]>6).sum())}'
LB=34
s=Image.new('RGB',(960,(540+LB)*2+34),(18,18,18)); d=ImageDraw.Draw(s)
for i,(tag,nm,x) in enumerate(((P,'AS PUSHED 9fca6dd3',a),(N,'NEW WAY (stencil mark, local trial)',c))):
    y=i*(540+LB)
    s.paste(Image.open(f'K/{tag}-f{f}.png').convert('RGB').resize((960,540),Image.LANCZOS),(0,y+LB))
    d.text((5,y+2),f'film frame {f}  {where}  {nm}',font=font,fill=(235,235,235))
    d.text((5,y+17),row(x),font=font,fill=(200,200,200))
t=lambda m: '(%d, %d, %d)'%tuple(round(float(v)) for v in b[m].mean(0))
d.text((5,(540+LB)*2+2),f'cone off (not shown): face {t(face)}; rim {t(rim)}; limbs {t(limbs)}; ground {t(near)}',font=font,fill=(200,200,200))
d.text((5,(540+LB)*2+17),'whole frames at half size.  "px lit" = px more than 3 from the cone-off draw (ground: more than 6, outside button and arrow)',font=font,fill=(200,200,200))
s.save(out); print(out,s.size,round(s.size[0]*s.size[1]/1e6,3)); print(row(a)); print(row(c))
