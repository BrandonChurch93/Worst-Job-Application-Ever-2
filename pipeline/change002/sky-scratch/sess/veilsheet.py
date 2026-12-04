import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np, scipy.ndimage as nd
A,B,out=sys.argv[1],sys.argv[2],sys.argv[3]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
TW,TH,LB=440,250,18
frames=[int(v) for v in sys.argv[4:]]
s=Image.new('RGB',(TW*2,(TH+LB)*2*((len(frames)+1)//2)),(18,18,18)); d=ImageDraw.Draw(s)
for i,f in enumerate(frames):
    a=Image.open(f'K/{A}-f{f}.png').convert('RGB'); b=Image.open(f'K/{B}-f{f}.png').convert('RGB')
    na,nb=np.asarray(a).astype(int),np.asarray(b).astype(int)
    o=(nb[...,0]>110)&(nb[...,2]<90)&(nb[...,0]-nb[...,2]>80)&(nb[...,1]<nb[...,0]*0.62)&(nb[...,1]>nb[...,0]*0.3)
    lab,n=nd.label(nd.binary_opening(o,iterations=2)); m=lab==(1+int(np.argmax(nd.sum(o,lab,range(1,n+1)))))
    ys,xs=np.nonzero(m); cx,cy=(xs.min()+xs.max())//2,(ys.min()+ys.max())//2
    x=max(0,min(1920-TW,cx-TW//2)); y=max(0,min(1080-TH,cy-TH//2))
    col,row=i%2,i//2
    for r,(im,arr,lab_) in enumerate(((a,na,'AS IS'),(b,nb,'MENDED'))):
        px,py=col*TW,(row*2+r)*(TH+LB)
        s.paste(im.crop((x,y,x+TW,y+TH)),(px,py+LB))
        med=tuple(int(v) for v in np.median(arr[m],axis=0))
        d.text((px+5,py+3),f'film frame {f}  {lab_}  real size  face median {med}',font=font,fill=(235,235,235))
s.save(out); print(out,s.size,round(s.size[0]*s.size[1]/1e6,3))
