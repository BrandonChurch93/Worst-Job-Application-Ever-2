import sys, json, numpy as np
from PIL import Image
P='/home/user/workspace/pin741/out/work/pinfx/'
w=np.array([0.2126,0.7152,0.0722])
for n in sys.argv[1:]:
    import glob,os
    for p in sorted(glob.glob(P+n+'/69*.png')):
        f=os.path.basename(p)[:-4]
        j=json.load(open(P+n+'/'+f+'.json')); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
        A=np.asarray(Image.open(p).convert('RGB')).astype(float)
        yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]; d=np.hypot(xx-x,yy-y)
        ring=(d>1.05*r)&(d<1.5*r); ins=d<0.9*r
        lum=A@w
        print(n,f,'ball r %.0f | ring 1.05-1.5 mean %.0f (rgb %s) | inside %.0f | share of ring over 235: %.3f'%(r,lum[ring].mean(),np.round(A[ring].mean(axis=0)),lum[ins].mean(),(lum[ring]>235).mean()))
