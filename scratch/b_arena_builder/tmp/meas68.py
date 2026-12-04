from PIL import Image
import numpy as np, sys
from scipy import ndimage
T=sys.argv[1]
o=lambda f,t=T: np.asarray(Image.open('/tmp/s197-%d-%s.png'%(f,t)).convert('RGB')).astype(int)
for f in [int(v) for v in sys.argv[2:]]:
    a=o(f); b=o(f,T+'nf'); d=np.abs(a-b).max(2)
    fl=(d>30)&(a[...,0]>150)&(a[...,0]>1.4*a[...,2])&((a[...,0]-b[...,0])>10)
    lum=(a*np.array([0.299,0.587,0.114])).sum(2); res=[]
    for y in range(0,1080,3):
        row=fl[y]; x=0
        while x<1920:
            if row[x]:
                x0=x
                while x<1920 and row[x]: x+=1
                w=x-x0
                if 16<=w<=80: res.append(lum[y,x0+w//2-1:x0+w//2+2].mean()-(lum[y,x0+2]+lum[y,x-3])/2)
            else: x+=1
    res=np.array(res); print(f,'tongue runs',len(res),'middle minus edge, luminance: median',round(float(np.median(res)),1),'share 25+',round(float((res>=25).mean()),2))
    fl2=ndimage.binary_closing(fl,iterations=2)
    la=a.sum(2)/3; lb=b.sum(2)/3
    sm=((lb-la)>12)&~ndimage.binary_dilation(fl2,iterations=3)
    base=sm&ndimage.binary_dilation(fl2,iterations=90)
    print('   smoke px within 90 px of a flame',int(base.sum()),'median level',round(float(np.median(la[base])),1),'the same px flames off',round(float(np.median(lb[base])),1),'share under 50',round(float((la[base]<50).mean()),2))
    ring=ndimage.binary_dilation(fl2,iterations=70)&~ndimage.binary_dilation(fl2,iterations=8)&~sm&(lb>60)&(lb<200)
    g=(a[...,0]-b[...,0])[ring]; wb=((a[...,0]-a[...,2])-(b[...,0]-b[...,2]))[ring]
    print('   px within 70 px of a flame, not flame, not smoke, level 60 to 200 before:',int(ring.sum()),'red gain mean',round(float(g.mean()),1),'median',float(np.median(g)),'share 20+',round(float((g>=20).mean()),2),'R minus B gain mean',round(float(wb.mean()),1))
