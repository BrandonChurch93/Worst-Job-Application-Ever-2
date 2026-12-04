import sys,glob,os,numpy as np
from PIL import Image
hero=(1212,884,98)
on,off=sys.argv[1],sys.argv[2]
for name in sorted(glob.glob(on+'/*.png')):
    a=np.asarray(Image.open(name).convert('RGB')).astype(float)
    b=np.asarray(Image.open(os.path.join(off,os.path.basename(name))).convert('RGB')).astype(float)
    H,W,_=a.shape
    L=lambda x:0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2]
    la,lb=L(a),L(b)
    yy,xx=np.mgrid[0:H,0:W]
    dh=np.hypot(xx-hero[0],yy-hero[1])/hero[2]
    flame=(dh>=1.0)&(dh<=1.7)&(yy<hero[1])&(lb>120)
    mine=(la-lb>25)&(dh>1.2)
    f=round(4758+60*float(name.split('-')[-1][:-4]))
    if mine.sum()==0: print(f,'no burst light'); continue
    pf=np.percentile(lb[flame],[50,90,99]); pm=np.percentile(la[mine],[50,90,99,100])
    print(f,'flame px %d med/p90/p99 %.0f %.0f %.0f'%((flame.sum(),)+tuple(pf)),'| burst-lit px %d med/p90/p99/max %.0f %.0f %.0f %.0f'%((mine.sum(),)+tuple(pm)),'| burst px over flame p90: %d, over 235: %d'%((la[mine]>pf[1]).sum(),(la[mine]>235).sum()))
