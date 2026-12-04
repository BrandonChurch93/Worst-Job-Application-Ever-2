import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
d='/home/user/workspace/pin741/out/work/pinfx/'
name=sys.argv[1]
L=lambda p: np.asarray(Image.open(d+p).convert('RGB'),int)
cen={6906:(558,293,104),6912:(479.5,269,111),6914:(479,273.5,111),6918:(521.5,282.5,92)}
for F in [int(x) for x in sys.argv[2:]] or [6906,6914]:
    off=L('al_off/%d.png'%F); a=L('%s/%d.png'%(name,F)); ch=np.abs(off-a).max(2)
    top=ch[0:12]>8; A=a[0:12][top]; grey=np.abs(A[:,0]-A[:,2])<25
    print(F,'top 12 rows changed>8:',top.sum(),'grey',grey.sum(),'warm',(~grey).sum())
    cx,cy,r=cen[F]; yy,xx=np.mgrid[0:540,0:960]; rr=np.hypot(xx-cx,yy-cy)/r
    fire=(a[...,0]-a[...,2]>60)&(ch>20); fire=nd.binary_dilation(fire,iterations=6)
    drop=(off-a).max(2); dk=(drop>8)&(rr>1.02)&~fire
    lab,n=nd.label(dk); sz=nd.sum(dk,lab,range(1,n+1)) if n else []
    print(F,'outside glass and fire darker>8:',dk.sum(),'>15:',((drop>15)&(rr>1.02)&~fire).sum(),'blobs',n,'largest',sorted(sz)[-5:] if n else [])
    dark=(off.sum(2)<450)&(rr<0.85); dr=(a-off)[...,0]
    print(F,'dome r<0.85 dark px %d: median %+d 90th %+d 99th %+d largest %+d over+20: %d'%(dark.sum(),np.median(dr[dark]),np.percentile(dr[dark],90),np.percentile(dr[dark],99),dr[dark].max(),(dr[dark]>20).sum()))
    if F==6914:
        m=(a*0.45).astype('uint8'); m[dk]=(255,0,255); Image.fromarray(m).save('/home/user/workspace/tmp/s171dark.png')
