# FINAL counters. usage: fmeas.py frame bx by br [mapOut]
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
f=sys.argv[1]; bx,by,br=map(float,sys.argv[2:5])
on=Image.open(f'fin/on_{f}.png').convert('RGB'); off=Image.open(f'fin/off_{f}.png').convert('RGB')
A=np.asarray(on,int); B=np.asarray(off,int); d=A-B; m=np.abs(d).max(2)
ys,xs=np.mgrid[0:1080,0:1920]; rr=np.hypot(xs-bx,ys-by)/br
fire=(m>30)&(A[...,0]>120)&(A[...,0]-A[...,2]>50); fire=nd.binary_opening(fire,iterations=1)
body=nd.binary_opening(fire,iterations=4); body=nd.binary_dilation(body,iterations=12)
near=nd.binary_dilation(fire,iterations=12)
# smoke: lighter grey over the background, next to the fire
smoke=(m>8)&(np.abs(d[...,0]-d[...,2])<14)&(d.sum(2)>0)
drop=(B-A).max(2)
dk=(drop>8)&(rr>1.02)&~near
print(f,'SHADE: px darker by more than 8 outside the glass and the fire (12 px margin): %d; by more than 25: %d; of them not under smoke: %d'%(dk.sum(),((drop>25)&(rr>1.02)&~near).sum(),(dk&~nd.binary_dilation(smoke,iterations=4)).sum()))
if dk.sum():
    lab,n=nd.label(dk); sz=nd.sum(dk,lab,range(1,n+1)); print('   blobs',n,'largest',sorted(sz.astype(int))[-5:],'x',xs[dk].min(),xs[dk].max(),'y',ys[dk].min(),ys[dk].max())
dark=(B.sum(2)<450)&(rr<0.85); dr=d[...,0]
if dark.sum(): print(f,'DOME: dark body behind the glass (r<0.85, %d px): red median %+d, 90th %+d, 99th %+d, largest %+d, px over +20: %d'%(dark.sum(),np.median(dr[dark]),np.percentile(dr[dark],90),np.percentile(dr[dark],99),dr[dark].max(),(dr[dark]>20).sum()))
allg=rr<0.97; print(f,'GLASS whole (r<0.97, %d px): red mean %+.1f, px over +20: %d, px over +40: %d'%(allg.sum(),dr[allg].mean(),(dr[allg]>20).sum(),(dr[allg]>40).sum()))
top=(m[0:24]>8); At=A[0:24][top]; dt=d[0:24][top]; g=(np.abs(dt[:,0]-dt[:,2])<14) if top.sum() else np.zeros(0,bool)
print(f,'TOP 24 rows: changed by more than 8: %d px, grey of them: %d'%(top.sum(),g.sum()))
top=(m[0:80]>8); dt=d[0:80][top]; g=(np.abs(dt[:,0]-dt[:,2])<14) if top.sum() else np.zeros(0,bool)
print(f,'TOP 80 rows: changed by more than 8: %d px, grey of them: %d'%(top.sum(),g.sum()))
F=A[body&fire].astype(float); r,g_,b=F[:,0],F[:,1],F[:,2]
pale=(r>240)&(g_>215)&(b>120); yel=(r>230)&(g_>170)&(b<=120); red=(r>150)&(g_<95)&(b<50); org=~pale&~yel&~red
print(f,'FIRE: px %d; pale %.1f, yellow %.1f, orange %.1f, deep red %.1f in 100; pale per 100 orange %.1f'%(len(F),100*pale.mean(),100*yel.mean(),100*org.mean(),100*red.mean(),100*pale.sum()/max(org.sum(),1)))
# at 960: brightest tenth of the fire against the bus
a9=np.asarray(on.resize((960,540),Image.LANCZOS),float)/255; b9=np.asarray(off.resize((960,540),Image.LANCZOS),float)/255
lum=lambda x: 0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2]
f9=np.asarray(Image.fromarray((body&fire).astype('uint8')*255).resize((960,540),Image.BILINEAR))>128
bus=(b9[...,0]>0.7)&(b9[...,1]>0.4)&(b9[...,1]<0.75)&(b9[...,2]<0.25)
lab,n=nd.label(bus); 
if n:
    sz=nd.sum(bus,lab,range(1,n+1)); bus=lab==(1+int(np.argmax(sz)))
    lf=lum(a9)[f9]; lb=lum(b9)[bus]
    print(f,'AT 960: fire %d px, luminance median %.3f, 90th %.3f, mean of brightest tenth %.3f, max %.3f | bus %d px, 99th %.3f, max %.3f'%(f9.sum(),np.median(lf),np.percentile(lf,90),np.sort(lf)[-max(len(lf)//10,1):].mean(),lf.max(),bus.sum(),np.percentile(lb,99),lb.max()))
# sparks: small warm things of mine away from the body
sp=(m>25)&(d[...,0]>25)&(d[...,0]-d[...,2]>20)&~body
lab,n=nd.label(nd.binary_dilation(sp,iterations=1)); 
if n:
    sl=nd.find_objects(lab); k=0; lens=[]; far=0
    for i,s in enumerate(sl):
        h=s[0].stop-s[0].start; w=s[1].stop-s[1].start; L=max(h,w)
        if 3<=L<=90:
            k+=1; lens.append(L)
            cy=(s[0].start+s[0].stop)/2; cx=(s[1].start+s[1].stop)/2
            if np.hypot(cx-bx,cy-by)>3.0*br: far+=1
    print(f,'SPARKS: %d small warm marks of mine outside the fire body (3 to 90 px long), median length %.0f px, farther than 3 radii from the ball: %d'%(k,np.median(lens) if lens else 0,far))
if len(sys.argv)>5:
    mm=(A*0.45).astype('uint8'); mm[dk]=(255,0,255); Image.fromarray(mm).resize((960,540)).save(sys.argv[5])
