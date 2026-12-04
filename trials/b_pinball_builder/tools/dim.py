import sys,glob,numpy as np
from PIL import Image
B=[(757,848),(1349,840),(672,790),(827,914),(621,920)]
hero=(1212,884,98)
for name in sorted(glob.glob(sys.argv[1]+'/*.png')):
    a=np.asarray(Image.open(name).convert('RGB')).astype(float); H,W,_=a.shape; s=W/1920
    lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    yy,xx=np.mgrid[0:H,0:W]
    dh=np.hypot(xx-hero[0]*s,yy-hero[1]*s)/(hero[2]*s)
    flame=(dh>=1.0)&(dh<=1.7)&(yy<hero[1]*s)
    near=np.zeros((H,W),bool)
    for x,y in B: near|=np.hypot(xx-x*s,yy-y*s)<=260*s
    near&=dh>1.9
    f=round(4758+60*float(name.split('-')[-1][:-4]))
    pf=np.percentile(lum[flame],[50,99,100]); pb=np.percentile(lum[near],[50,99,99.9,100])
    print(f,'flame med/p99/max %.0f %.0f %.0f'%tuple(pf),'| bursts med/p99/p99.9/max %.0f %.0f %.0f %.0f'%tuple(pb),'| px over 235 lum: flame %d bursts %d'%((lum[flame]>235).sum(),(lum[near]>235).sum()))
