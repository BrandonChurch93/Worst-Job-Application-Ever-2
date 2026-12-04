from PIL import Image, ImageDraw, ImageFont
import numpy as np, scipy.ndimage as nd
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
TW,WH,CH,LB=344,194,176,16
cols=[(8082,'q0','q6'),(9985,'q0','q6'),(9995,'q0','q6'),(10020,'n1','q6')]
s=Image.new('RGB',(TW*4,(WH+LB)*2+(CH+LB)*2),(18,18,18)); d=ImageDraw.Draw(s)
for c,(f,A,B) in enumerate(cols):
    a=Image.open(f'K/{A}-f{f}.png').convert('RGB'); b=Image.open(f'K/{B}-f{f}.png').convert('RGB')
    na,nb=np.asarray(a).astype(int),np.asarray(b).astype(int)
    o=(nb[...,0]>110)&(nb[...,2]<90)&(nb[...,0]-nb[...,2]>80)&(nb[...,1]<nb[...,0]*0.62)&(nb[...,1]>nb[...,0]*0.3)
    lab,n=nd.label(nd.binary_opening(o,iterations=2)); m=lab==(1+int(np.argmax(nd.sum(o,lab,range(1,n+1)))))
    ys,xs=np.nonzero(m); cx,cy=(xs.min()+xs.max())//2,(ys.min()+ys.max())//2
    x=max(0,min(1920-TW,cx-TW//2)); y=max(0,min(1080-CH,cy-CH//2))
    diff=int((np.abs(na-nb).max(2)>3).sum())
    for r,(im,arr,t) in enumerate(((a,na,'AS IS'),(b,nb,'MENDED 9fca6dd3'))):
        med=tuple(int(v) for v in np.median(arr[m],axis=0))
        px,py=c*TW,r*(WH+LB)
        s.paste(im.resize((TW,WH),Image.LANCZOS),(px,py+LB))
        d.text((px+4,py+2),f'film {f}  {t}  join  draft  whole frame',font=font,fill=(235,235,235))
        py=2*(WH+LB)+r*(CH+LB)
        s.paste(im.crop((x,y,x+TW,y+CH)),(px,py+LB))
        d.text((px+4,py+2),f'{f} {t.split()[0]} real size  face {med}' if f!=8082 else f'{f} {t.split()[0]} real size  {diff} px differ by >3',font=font,fill=(235,235,235))
s.save('send/r37-veil-mend-9fca6dd3.png'); print(s.size,round(s.size[0]*s.size[1]/1e6,3))
