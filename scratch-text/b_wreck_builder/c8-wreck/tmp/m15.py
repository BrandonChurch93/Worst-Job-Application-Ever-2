# m15.py ON: the measures of a draw (ON) against OFF (o1) and the join (b14, 10106 in b13).
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
S='s47/'; ON=sys.argv[1]
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
red=lambda p:(p[...,0]>140)&(p[...,0]>1.6*p[...,2])
bo=lambda p:(p[...,0]>215)&(p[...,1]>110)&(p[...,2]<100)
for f,j in ((10250,'b14'),(10310,'b14'),(10370,'b14'),(10106,'b13')):
    if not os.path.exists(S+ON+'/f%d.png'%f): continue
    a,o,b=L(ON,f),L('o1',f),L(j,f)
    cap=(477,327,665,388) if f==10106 else (572,351,745,405); whole=(469,319,673,402) if f==10106 else (566,344,752,418)
    m=np.ones(a.shape[:2],bool); m[cap[1]-12:cap[3]+13,cap[0]-12:cap[2]+13]=False
    r=[int((red(x)&m).sum()) for x in (a,o,b)]
    lo=np.zeros_like(m); lo[440:,:]=True
    q=[int((bo(x)&m&lo).sum()) for x in (a,o,b)]
    print(f,'red ON/OFF/join',r,'ON over join in 100: %.1f'%(100*(r[0]-r[2])/r[2]),'| bright orange low strip ON/OFF/join',q)
    d=np.abs(a-o).max(axis=2); dj=np.abs(a-b).max(axis=2)
    bx=lambda dd,bb,g=0:int((dd[bb[1]-g:bb[3]+1+g,bb[0]-g:bb[2]+1+g]>0).sum())
    print('   ON vs OFF px: cap box',bx(d,cap),'whole button + 10',bx(d,whole,10),'words',bx(d,(570,89,750,108)) if f!=10106 else '-','| ON vs join: cap box',bx(dj,cap),'whole button + 10',bx(dj,whole,10),'words',bx(dj,(570,89,750,108)) if f!=10106 else '-')
    c=a[cap[1]:cap[3]+1,cap[0]:cap[2]+1]; og=(c[...,0]>200)&(c[...,1]>80)&(c[...,1]<150)&(c[...,2]<70); wh=(c.min(axis=2)>225)
    lab,n=nd.label(wh,structure=np.ones((3,3)))
    print('   cap box: orange px',int(og.sum()),'white px of the word',int(wh.sum()),'| brightest px outside the whole button + 10, within 60 px of it: ',end='')
    nb=np.zeros_like(m); nb[max(0,whole[1]-60):whole[3]+61,max(0,whole[0]-60):whole[2]+61]=True; nb[whole[1]-10:whole[3]+11,whole[0]-10:whole[2]+11]=False
    lum=0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2]; warm=(a[...,0]>a[...,2]*1.4)
    print('warm px most luma %.0f (cap middle luma %.0f)'%(lum[nb&warm].max(),np.median(lum[cap[1]:cap[3]+1,cap[0]:cap[2]+1][og])))
    e=d[430:,790:]; print('   ON vs OFF east of x 790, y>=430: px over 8:',int((e>8).sum()),'most',int(e.max()))
    if f!=10106:
        u=d[180:270,540:880]; ys,xs=np.nonzero(u>24); print('   upper band x 540-880 y 180-270 ON vs OFF: px over 8',int((u>8).sum()),'over 24',int((u>24).sum()),('box x %d-%d y %d-%d'%(xs.min()+540,xs.max()+540,ys.min()+180,ys.max()+180)) if len(xs) else '')
        bb=bo(a)[150:300,520:900]; lab,n=nd.label(bb,structure=np.ones((3,3))); dist=nd.distance_transform_edt(bb)
        rows=[]
        for i in range(1,n+1):
            ys,xs=np.nonzero(lab==i)
            if len(ys)>=4: rows.append((len(ys),xs.min()+520,xs.max()+520,ys.min()+150,ys.max()+150,max(xs.max()-xs.min(),ys.max()-ys.min())+1,2*dist[lab==i].max()))
        rows.sort(reverse=True); print('   upper band bright orange',int(bb.sum()),'px; shapes of 4+:',len(rows),'; OFF there',int(bo(o)[150:300,520:900].sum()))
        for rr in rows[:6]: print('     %4d px  x %d-%d  y %d-%d  long %d  wide %.1f'%rr)
