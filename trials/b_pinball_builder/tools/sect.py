import sys, numpy as np
from PIL import Image
cx,cy,r=map(float,sys.argv[1:4]); files=sys.argv[4:]
l=lambda x:(x[...,0]*.2126+x[...,1]*.7152+x[...,2]*.0722)
ims=[l(np.asarray(Image.open(f).convert('RGB')).astype(float)) for f in files]
H,W=ims[0].shape; yy,xx=np.mgrid[0:H,0:W]; rho=np.hypot(xx-cx,yy-cy)/r; th=(np.degrees(np.arctan2(-(yy-cy),xx-cx))%360)
bands=[(0.86,0.90),(0.93,0.95),(0.96,0.98),(0.985,1.0),(1.015,1.05)]
print('sector(deg, 0 = right, 90 = up)  '+'  '.join('%.3f-%.3f'%b for b in bands))
for s in range(12):
    m=(th>=s*30)&(th<s*30+30)
    row=[]
    for a,b in bands:
        k=m&(rho>=a)&(rho<b)
        row.append('/'.join('%3.0f'%im[k].mean() for im in ims))
    print('%3d-%3d'%(s*30,s*30+30),'   '.join(row))
