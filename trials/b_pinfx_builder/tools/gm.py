import sys, json, numpy as np, glob, os
from PIL import Image
P='/home/user/workspace/pin741/out/work/pinfx/'
w=np.array([0.2126,0.7152,0.0722])
for n in sys.argv[1:]:
    for p in sorted(glob.glob(P+n+'/69*.png')):
        f=os.path.basename(p)[:-4]
        j=json.load(open(P+n+'/'+f+'.json')); A=np.asarray(Image.open(p).convert('RGB')).astype(float)
        x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
        yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]; d=np.hypot(xx-x,yy-y)
        lum=A@w
        ins=d<0.9*r
        face=(d<0.6*r)&(lum>180)
        glass=ins&(lum<175)
        up=glass&(yy<y); lo=glass&(yy>=y)
        rb=lambda m: np.median(A[m][:,0]-A[m][:,2])
        print(n,f,'inside all R-B %.0f | glass (not arrow) med %s R-B %.0f | upper half R-B %.0f | lower half R-B %.0f | arrow face med %s'%(rb(ins),np.round(np.median(A[glass],axis=0)),rb(glass),rb(up),rb(lo),np.round(np.median(A[face],axis=0))))
