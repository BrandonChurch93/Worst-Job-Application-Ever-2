import sys,json,numpy as np
from PIL import Image
import scipy.ndimage as nd
on,off=sys.argv[1],sys.argv[2]
for f in sys.argv[3:]:
    a=np.asarray(Image.open('%s/%s.png'%(on,f)).convert('RGB')).astype(int); b=np.asarray(Image.open('%s/%s.png'%(off,f)).convert('RGB')).astype(int)
    j=json.load(open('%s/%s.json'%(on,f))); bx,by,D=j['ballX'],j['ballY'],j['ballScreenPx']; r=D/2
    d=a-b; fire=(np.abs(d).max(-1)>30)&(a[...,0]>150)&(a[...,0]-a[...,2]>60)
    lab,n=nd.label(nd.binary_dilation(fire,iterations=3)); 
    yy,xx=np.mgrid[0:1080,0:1920]; rr=np.hypot(xx-bx,yy-by)
    near=np.unique(lab[(rr<r*1.15)&fire]); near=near[near>0]
    body=np.isin(lab,near)&fire
    ys,xs=np.nonzero(body)
    far=fire&~body
    ins=(rr<r*0.95)
    arrow=(rr<r*0.6)
    print('%s ball (%d,%d) width %d px | fire px %d, joined to him %d, apart %d | his fire: farthest reach %.2f widths from his middle, top %.2f widths over his top, widest %.2f x %.2f widths | fire px inside his outline %d (%.1f in 100 of the disc), over the middle 0.6: %d | arrow disc white>225: on %d off %d'%(f,bx,by,D,fire.sum(),body.sum(),far.sum(),(rr[body].max()/D) if body.any() else 0,((by-r-ys.min())/D) if body.any() else 0,((xs.max()-xs.min())/D) if body.any() else 0,((ys.max()-ys.min())/D) if body.any() else 0,(fire&ins).sum(),100*(fire&ins).sum()/ins.sum(),(fire&arrow).sum(),((a.min(-1)>225)&ins).sum(),((b.min(-1)>225)&ins).sum()))
