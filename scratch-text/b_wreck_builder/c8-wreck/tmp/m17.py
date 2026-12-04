# m17.py A B: state A (older) against state B (newer) on own 10106, 10230, 10370: what B takes away, what B is brighter in, the low strip's joined mass, the flecks, yellow
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
A,B=sys.argv[1],sys.argv[2]
L=lambda d,f: np.asarray(Image.open('s47/%s/f%d.png'%(d,f)).convert('RGB')).astype(int)
lum=lambda p:0.299*p[...,0]+0.587*p[...,1]+0.114*p[...,2]
org=lambda p:(p[...,0]>180)&(p[...,1]>60)&(p[...,1]<175)&(p[...,2]<95)&(p[...,0]>1.8*p[...,2])
yel=lambda p:(p[...,0]>215)&(p[...,1]>165)&(p[...,2]<140)
warm=lambda p:(p[...,0]>170)&(p[...,0]>1.8*p[...,2])&(p[...,1]>70)
for f in (10106,10230,10370):
    a,b=L(A,f),L(B,f); r=lum(b)-lum(a); walk=f!=10106
    cap=(572,351,745,405) if walk else (477,327,665,388)
    m=np.ones(a.shape[:2],bool); m[cap[1]-12:cap[3]+13,cap[0]-12:cap[2]+13]=False
    print(f,'%s brighter than %s by over 8 of luma: %d px, over 24: %d | darker by over 8: %d | east of x 790 brighter over 8: %d, over 24: %d'%(B,A,int((r>8).sum()),int((r>24).sum()),int((r<-8).sum()),int((r[:,790:]>8).sum()),int((r[:,790:]>24).sum())))
    print('   yellow px outside the cap (R>215, G>165):',A,int((yel(a)&m).sum()),B,int((yel(b)&m).sum()))
    sl=(slice(438,533),slice(380,721)) if not walk else (slice(420,540),slice(330,900))
    for nm,x in ((A,a),(B,b)):
        o=org(x)&m; o=o[sl]; lab,n=nd.label(o,structure=np.ones((3,3))); sz=np.bincount(lab.ravel())[1:] if n else np.array([0])
        print('   %s low field orange px %d in %d shapes, largest %d, shapes of 40+ px: %d, of 6 to 39: %d, under 6: %d'%(nm,int(o.sum()),n,int(sz.max()),int((sz>=40).sum()),int(((sz>=6)&(sz<40)).sum()),int((sz<6).sum())))
    if walk:
        for nm,bx in (('flecks upper left x 440-530 y 425-452',(440,425,530,452)),('flecks left of the button x 440-555 y 340-420',(440,340,555,420)),('near vein x 590-700 y 453-468',(590,453,700,468))):
            print('   '+nm+':',{d:int(warm(L(d,f)[bx[1]:bx[3],bx[0]:bx[2]]).sum()) for d in (A,B,'o4' if f==10230 else 'o1','b18' if f==10230 else 'b14')})
    else:
        bx=(490,440,640,452); print('   top band x 490-640 y 440-452:',{d:int(warm(L(d,f)[bx[1]:bx[3],bx[0]:bx[2]]).sum()) for d in (A,B,'o1','b13')})
