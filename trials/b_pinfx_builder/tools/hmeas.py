import sys,numpy as np
from PIL import Image
import scipy.ndimage as nd
F=sys.argv[1]; bx,by,br=[float(v) for v in sys.argv[2:5]]; cols=[int(v) for v in sys.argv[5:9]] if len(sys.argv)>8 else [780,930,1040,1200]
a=np.asarray(Image.open('fin/on_%s.png'%F).convert('RGB')).astype(int); b=np.asarray(Image.open('fin/off_%s.png'%F).convert('RGB')).astype(int)
d=a-b; fire=(np.abs(d).max(-1)>30)&(a[...,0]>150)&(a[...,0]-a[...,2]>60)
lab,n=nd.label(fire); sz=nd.sum(fire,lab,range(1,n+1)); body=lab==(1+int(np.argmax(sz)))
ys,xs=np.nonzero(body); print(F,'one body px',int(body.sum()),'x',xs.min(),xs.max(),'y',ys.min(),ys.max(),'next loose parts',sorted(sz.astype(int))[-4:-1])
H=[]
for x0,x1,name in ((cols[0],cols[1],'first'),(cols[1],cols[2],'dip'),(cols[2],cols[3],'second')):
    sub=body[:,x0:x1]; yy,xx=np.nonzero(sub); top=yy.min(); tx=x0+int(np.median(xx[yy==top]))
    rim=by-np.sqrt(max(br*br-(tx-bx)**2,0)); h=rim-top; H.append(h)
    print('  ',name,'tip at',tx,top,'= %.0f px = %.2f radii over the rim'%(h,h/br))
# lowest point of the body's top line between the two tips
print('   second/first %.2f, dip/first %.2f'%(H[2]/H[0],H[1]/H[0]))
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; r=np.hypot(xx-bx,yy-by)/br
for lo,hi in ((0.80,0.9),(0.9,0.95),(0.95,1.0)):
    m=(r>lo)&(r<hi)&(yy<by-60); f=m&(d[...,0]>25)&(a[...,0]-a[...,2]>70)
    print('   inside the outline r %.2f-%.2f: warm px %d of %d, mean red +%.1f'%(lo,hi,f.sum(),m.sum(),d[...,0][m].mean()))
arrow=(r<0.6); print('   over the middle 0.6 of the disc: px changed by more than 12: %d'%int(((np.abs(d).max(-1)>12)&arrow).sum()))
sp=(np.abs(d).max(-1)>30)&(d[...,0]>30)&~nd.binary_dilation(body,iterations=4)&(r>1.02)
lab2,n2=nd.label(sp); W=[];L=[];far=0;bright=[];white=0;big=0
for i,sl in enumerate(nd.find_objects(lab2)):
    msk=lab2[sl]==i+1; cnt=msk.sum()
    if cnt<6 or cnt>900: continue
    py,px=np.nonzero(msk); c=np.cov(np.vstack([px,py])); ev=np.sqrt(np.maximum(np.linalg.eigvalsh(c),0))*4
    cx=px.mean()+sl[1].start; cy=py.mean()+sl[0].start
    if cx<8 or cy<8: continue
    if np.hypot(cx-bx,cy-by)>3*br: far+=1; continue
    W.append(ev[0]); L.append(ev[1]); px_=a[sl][msk]; bright.append(px_.max(-1).max()/255); white+= int((px_.min(-1)>200).any()); big+= int(cnt>=40)
print('   sparks: %d dashes, median width %.1f px (90th %.1f), median length %.1f; of them 40 px or more in area (found at 960): %d; with a white point (a px over 200 in all three): %d; beyond 3 radii: %d; median of their brightest px %.2f'%(len(W),np.median(W),np.percentile(W,90),np.median(L),big,white,far,np.median(bright)))
# shards: gold marks in OFF near
